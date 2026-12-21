<?php
/**
 * Onboarding wizard tracking service.
 *
 * @package AbabilPlayerPro
 * @subpackage Services
 */

namespace AbabilPlayerPro\Services;

defined( 'ABSPATH' ) || exit;

/**
 * Stores onboarding completion state and exposes REST endpoints for the wizard UI.
 */
class Onboarding {

	/**
	 * Option key for onboarding completion status.
	 *
	 * @var string
	 */
	private $status_option = 'ababil_player_pro_onboarding_completed';

	/**
	 * Option key recording how the wizard ended ('completed' or 'skipped').
	 *
	 * Only the wizard endpoints write this — unlike the completion flag,
	 * which legacy installs and the 4.2.0 backfill also set — so the
	 * analytics sweep can tell a real wizard outcome from old state.
	 *
	 * @var string
	 */
	private $result_option = 'ababil_player_pro_onboarding_result';

	/**
	 * Option key storing the step the user bailed on.
	 *
	 * @var string
	 */
	private $skipped_step_option = 'ababil_player_pro_onboarding_skipped_step';

	/**
	 * Register hooks and REST routes.
	 */
	public function register() {
		add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );
		add_action( 'admin_init', array( $this, 'maybe_redirect_to_onboarding' ) );
	}

	/**
	 * Register REST API routes for onboarding.
	 */
	public function register_rest_routes() {
		register_rest_route(
			'ababil-player-pro/v1',
			'/onboarding/set-status',
			array(
				'methods'             => 'POST',
				'callback'            => array( $this, 'set_status' ),
				'permission_callback' => function () {
					return current_user_can( 'manage_options' );
				},
				'args'                => array(
					'status'          => array(
						'type'              => 'string',
						'required'          => true,
						'enum'              => array( 'completed', 'skipped' ),
						// Custom sanitize_callback suppresses the auto-attached
						// enum check, so wire validation back in explicitly.
						'validate_callback' => 'rest_validate_request_arg',
						'sanitize_callback' => 'sanitize_text_field',
					),
					'skipped_on_step' => array(
						'type'              => 'string',
						'required'          => false,
						'enum'              => array( 'welcome', 'user_info', 'premium_features', 'integrations' ),
						'validate_callback' => 'rest_validate_request_arg',
						'sanitize_callback' => 'sanitize_key',
					),
				),
			)
		);

		register_rest_route(
			'ababil-player-pro/v1',
			'/onboarding/get-status',
			array(
				'methods'             => 'GET',
				'callback'            => array( $this, 'get_status' ),
				'permission_callback' => function () {
					return current_user_can( 'manage_options' );
				},
			)
		);

		register_rest_route(
			'ababil-player-pro/v1',
			'/onboarding/save-user-info',
			array(
				'methods'             => 'POST',
				'callback'            => array( $this, 'save_user_info' ),
				'permission_callback' => function () {
					return current_user_can( 'manage_options' );
				},
				'args'                => array(
					'firstName'  => array(
						'type'              => 'string',
						'required'          => false,
						'sanitize_callback' => 'sanitize_text_field',
					),
					'lastName'   => array(
						'type'              => 'string',
						'required'          => false,
						'sanitize_callback' => 'sanitize_text_field',
					),
					'email'      => array(
						'type'              => 'string',
						'required'          => false,
						'default'           => '',
						'sanitize_callback' => 'sanitize_email',
						'validate_callback' => 'rest_validate_request_arg',
					),
					// Explicit booleans. REST coerces '0', '', 'false' to false correctly;
					// PHP's (bool) cast on the string 'false' would coerce it to true.
					'subscribe'  => array(
						'type'     => 'boolean',
						'required' => false,
						'default'  => false,
					),
					'usageOptIn' => array(
						'type'     => 'boolean',
						'required' => false,
						'default'  => false,
					),
				),
			)
		);
	}

	/**
	 * Set onboarding completion status.
	 *
	 * @param \WP_REST_Request $request Request object.
	 * @return \WP_REST_Response
	 */
	public function set_status( $request ) {
		$status = (string) $request->get_param( 'status' );

		// Mark onboarding finished either way so activation redirects stop.
		update_option( $this->status_option, 'yes' );

		if ( 'skipped' === $status ) {
			// A completion is sticky — a later re-run that gets bailed on
			// shouldn't downgrade the recorded outcome.
			if ( 'completed' !== get_option( $this->result_option ) ) {
				update_option( $this->result_option, 'skipped', false );
				$step = (string) $request->get_param( 'skipped_on_step' );
				if ( '' !== $step ) {
					update_option( $this->skipped_step_option, $step, false );
				} else {
					// Re-skip without a step: clear any stale step from a prior
					// skip so the recorded value always reflects the latest skip.
					delete_option( $this->skipped_step_option );
				}
			}
		} else {
			update_option( $this->result_option, 'completed', false );
			delete_option( $this->skipped_step_option );
		}

		return new \WP_REST_Response( array( 'success' => true ), 200 );
	}

	/**
	 * Get onboarding completion status.
	 *
	 * @return \WP_REST_Response
	 */
	public function get_status() {
		$status = get_option( $this->status_option, 'no' );

		return new \WP_REST_Response(
			array(
				'success' => true,
				'status'  => $status,
			),
			200
		);
	}

	/**
	 * Check if onboarding is completed.
	 *
	 * @return bool
	 */
	public function is_completed() {
		return 'yes' === get_option( $this->status_option, 'no' );
	}

	/**
	 * Redirect to onboarding on first activation.
	 */
	public function maybe_redirect_to_onboarding() {
		$redirect = get_transient( 'ababil_player_pro_activation_redirect' );

		if ( ! $redirect ) {
			return;
		}

		delete_transient( 'ababil_player_pro_activation_redirect' );

		// Don't redirect if onboarding is already completed.
		if ( $this->is_completed() ) {
			return;
		}

		// Don't redirect on multisite network activation.
		if ( is_network_admin() ) {
			return;
		}

		// Don't redirect during AJAX or REST requests.
		if ( wp_doing_ajax() || defined( 'REST_REQUEST' ) ) {
			return;
		}

		// Don't redirect if activating multiple plugins.
		if ( isset( $_GET['activate-multi'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return;
		}

		wp_safe_redirect(
			admin_url( 'admin.php?page=ababil-dashboard&post_type=ababil_video&tab=Onboarding' )
		);
		exit;
	}

	/**
	 * Save the usage tracking choice, and the user info plus lead only when
	 * the user subscribed to email updates.
	 *
	 * @param \WP_REST_Request $request Request object.
	 * @return \WP_REST_Response|\WP_Error
	 */
	public function save_user_info( $request ) {
		if ( $request->get_param( 'subscribe' ) && ! is_email( $request->get_param( 'email' ) ) ) {
			return new \WP_Error(
				'rest_invalid_param',
				__( 'A valid email is required to subscribe to Ababil updates.', 'ababil-player-pro' ),
				array( 'status' => 400 )
			);
		}

		$option_key = 'ababil_player_pro_onboarding_user_info';
		$option_key = 'ababil_player_pro_onboarding_user_info';

		if ( ! $request->get_param( 'subscribe' ) ) {
			delete_option( $option_key );
			return new \WP_REST_Response( array( 'success' => true ), 200 );
		}

		$first_name = sanitize_text_field( $request->get_param( 'firstName' ) );
		$last_name  = sanitize_text_field( $request->get_param( 'lastName' ) );
		$email      = sanitize_email( $request->get_param( 'email' ) );

		$user_info = array(
			'first_name' => $first_name,
			'last_name'  => $last_name,
			'email'      => $email,
		);

		// Save locally with autoload=no — this option holds PII (email, name)
		// and should not be loaded into every pageload's autoload cache.
		if ( false === get_option( $option_key, false ) ) {
			add_option( $option_key, $user_info, '', false );
		} else {
			update_option( $option_key, $user_info );
		}

		// Hidden fields are collected on the server so the browser cannot spoof them.
		$domain = wp_parse_url( home_url(), PHP_URL_HOST );
		$domain = is_string( $domain ) ? $domain : '';

		$ip = false;
		if ( ! empty( $_SERVER['REMOTE_ADDR'] ) ) {
			$ip = filter_var( wp_unslash( $_SERVER['REMOTE_ADDR'] ), FILTER_VALIDATE_IP );
		}
		if ( ! $ip && ! empty( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) {
			$forwarded = explode( ',', (string) wp_unslash( $_SERVER['HTTP_X_FORWARDED_FOR'] ) );
			$ip        = filter_var( trim( $forwarded[0] ), FILTER_VALIDATE_IP );
		}
		$ip = $ip ? $ip : '';

		$created_at = current_time( 'mysql' );

		$subscriber = array(
			'email'      => $email,
			'first_name' => $first_name,
			'last_name'  => $last_name,
			'name'       => trim( $first_name . ' ' . $last_name ),
			'domain'     => $domain,
			'ip'         => $ip,
			'ip_address' => $ip,
			'created_at' => $created_at,
			'date'       => $created_at,
			'source'     => 'ababil-player-pro',
		);

		// Local copy (autoload=no) is a fallback if the remote API is unavailable.
		$subscribers = get_option( 'ababil_player_pro_subscribers', array() );
		if ( ! is_array( $subscribers ) ) {
			$subscribers = array();
		}
		$subscribers[ md5( strtolower( $email ) ) ] = $subscriber;
		update_option( 'ababil_player_pro_subscribers', $subscribers, false );

		// Send the record to the Ababil subscriber API on ameerbaksh.in.
		$remote = apply_filters( 'ababil_player_pro_subscribe_remote_enabled', true )
			? $this->send_subscriber_to_api( $subscriber )
			: array(
				'ok'       => false,
				'status'   => 0,
				'disabled' => true,
			);

		// Let the site admin know a subscription came in.
		$this->notify_admin( $subscriber, $remote );

		// Confirmation shown to the person who submitted the form.
		$this->send_confirmation_email( $subscriber );

		return new \WP_REST_Response(
			array(
				'success' => true,
				'message' => __( 'Thanks for subscribe, you will get update about Ababil new products.', 'ababil-player-pro' ),
				'remote'  => $remote,
			),
			200
		);
	}

	/**
	 * POST a subscriber record to the Ababil subscriber API.
	 *
	 * The endpoint can be overridden with the ABABIL_SUBSCRIBE_ENDPOINT
	 * constant or the ababil_player_pro_subscribe_endpoint filter. An
	 * optional ABABIL_SUBSCRIBE_API_KEY / ababil_player_pro_subscribe_api_key
	 * value is sent in the X-Api-Key header when the remote script needs one.
	 *
	 * @param array $subscriber Subscriber record.
	 * @return array Status of the remote request.
	 */
	private function send_subscriber_to_api( $subscriber ) {
		$endpoint = defined( 'ABABIL_SUBSCRIBE_ENDPOINT' )
			? (string) constant( 'ABABIL_SUBSCRIBE_ENDPOINT' )
			: (string) apply_filters( 'ababil_player_pro_subscribe_endpoint', 'https://ameerbaksh.in/subscribers/ababilplayer-sites.php' );

		if ( ! $endpoint || ! wp_http_validate_url( $endpoint ) ) {
			return array( 'ok' => false, 'status' => 0 );
		}

		$api_key = defined( 'ABABIL_SUBSCRIBE_API_KEY' )
			? (string) constant( 'ABABIL_SUBSCRIBE_API_KEY' )
			: (string) apply_filters( 'ababil_player_pro_subscribe_api_key', '' );

		// Form fields suit a plain $_POST based PHP endpoint; `payload` also
		// carries the whole record as JSON for JSON-based handlers.
		$body = array(
			'name'        => $subscriber['name'],
			'first_name'  => $subscriber['first_name'],
			'last_name'   => $subscriber['last_name'],
			'email'       => $subscriber['email'],
			'domain'      => $subscriber['domain'],
			'ip'          => $subscriber['ip'],
			'ip_address'  => $subscriber['ip'],
			'created_at'  => $subscriber['created_at'],
			'date'        => $subscriber['created_at'],
			'source'      => $subscriber['source'],
			'payload'     => wp_json_encode( $subscriber ),
		);

		$headers = array( 'Content-Type' => 'application/x-www-form-urlencoded' );
		if ( $api_key ) {
			$headers['X-Api-Key'] = $api_key;
		}

		$response = wp_safe_remote_post(
			$endpoint,
			array(
				'method'      => 'POST',
				'body'        => $body,
				'headers'     => $headers,
				'timeout'     => 10,
				'redirection' => 3,
			)
		);

		if ( is_wp_error( $response ) ) {
			return array( 'ok' => false, 'status' => 0, 'error' => $response->get_error_message() );
		}

		$status = (int) wp_remote_retrieve_response_code( $response );
		return array( 'ok' => ( $status >= 200 && $status < 300 ), 'status' => $status );
	}

	/**
	 * Email the site admin the submitted subscription details.
	 *
	 * @param array $subscriber Subscriber record.
	 * @param array $remote     Result of the remote API call.
	 * @return void
	 */
	private function notify_admin( $subscriber, $remote ) {
		if ( ! apply_filters( 'ababil_player_pro_notify_admin_on_subscribe', true ) ) {
			return;
		}

		$to = get_option( 'admin_email' );
		if ( ! is_email( $to ) ) {
			return;
		}

		$subject = sprintf( __( 'New Ababil Player Pro subscription: %s', 'ababil-player-pro' ), $subscriber['email'] );
		$lines   = array(
			__( 'A new subscriber joined via Ababil Player Pro:', 'ababil-player-pro' ),
			'',
			sprintf( __( 'Name: %s', 'ababil-player-pro' ), $subscriber['name'] ),
			sprintf( __( 'Email: %s', 'ababil-player-pro' ), $subscriber['email'] ),
			sprintf( __( 'Domain: %s', 'ababil-player-pro' ), $subscriber['domain'] ),
			sprintf( __( 'IP: %s', 'ababil-player-pro' ), $subscriber['ip'] ),
			sprintf( __( 'Created: %s', 'ababil-player-pro' ), $subscriber['created_at'] ),
			sprintf( __( 'Remote API: %s', 'ababil-player-pro' ), $remote['ok'] ? __( 'Saved', 'ababil-player-pro' ) : __( 'Pending', 'ababil-player-pro' ) ),
		);

		wp_mail( $to, $subject, implode( "\n", $lines ) );
	}

	/**
	 * Send the subscriber the thank-you confirmation.
	 *
	 * @param array $subscriber Subscriber record.
	 * @return void
	 */
	private function send_confirmation_email( $subscriber ) {
		if ( ! apply_filters( 'ababil_player_pro_send_subscribe_confirmation', true ) || ! is_email( $subscriber['email'] ) ) {
			return;
		}

		$subject = __( 'Thanks for subscribing to Ababil', 'ababil-player-pro' );
		$message = __( 'Thanks for subscribe, you will get update about Ababil new products.', 'ababil-player-pro' );

		wp_mail( $subscriber['email'], $subject, $message );
	}
}

<?php
/**
 * Usage service for plugin statistics.
 *
 * @package AbabilPlayerPro\Services
 */

namespace AbabilPlayerPro\Services;

use AbabilPlayerPro\Contracts\Service;

defined( 'ABSPATH' ) || exit;

/**
 * Usage Service.
 *
 * Tracks the daily view counter shown in the dashboard. No data leaves the
 * site: counts are stored in a local transient and pruned automatically.
 *
 * @package AbabilPlayerPro\Services
 */
class Usage implements Service {

	/**
	 * The transient key for daily view counts.
	 *
	 * Stores an array: { "2026-03-23": 42, "2026-03-24": 15 }.
	 * Auto-expires after DAILY_VIEWS_TTL seconds — no manual cleanup needed.
	 *
	 * @var string
	 */
	const DAILY_VIEWS_OPTION = 'ababil_player_pro_daily_views';

	/**
	 * TTL for the daily views transient (7 days in seconds).
	 *
	 * @var int
	 */
	const DAILY_VIEWS_TTL = 7 * 86400;

	/**
	 * Maximum view count accepted per single request.
	 *
	 * @var int
	 */
	const MAX_VIEWS_PER_REQUEST = 100;

	/**
	 * Register the service.
	 *
	 * AJAX hooks are registered unconditionally so they work for both
	 * logged-in and logged-out users.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'wp_ajax_ababil_player_pro_daily_views', array( $this, 'handle_daily_views' ) );
		add_action( 'wp_ajax_nopriv_ababil_player_pro_daily_views', array( $this, 'handle_daily_views' ) );
	}

	/**
	 * AJAX handler for the daily views counter.
	 *
	 * Called via wp_ajax_ababil_player_pro_daily_views and
	 * wp_ajax_nopriv_ababil_player_pro_daily_views.
	 *
	 * Nonce intentionally omitted: this is a nopriv endpoint where the nonce is
	 * shared across all anonymous users (no CSRF protection value) and becomes
	 * stale on cached pages. Security is provided by the filter escape hatch
	 * and the per-request count cap.
	 *
	 * @return void
	 */
	public function handle_daily_views() {
		if ( ! apply_filters( 'ababil_player_pro_daily_views_enabled', true ) ) {
			wp_send_json_error( 'disabled', 403 );
		}

		// Lightweight per-IP rate limit: this endpoint is intentionally
		// nonce-free for cached pages, so cap how often one client can bump
		// the public counter.
		$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		$key = 'ababil_player_pro_views_rl_' . md5( $ip );
		$hit = (int) get_transient( $key );
		if ( $hit >= 60 ) {
			wp_send_json_error( 'rate_limited', 429 );
		}
		set_transient( $key, $hit + 1, MINUTE_IN_SECONDS );

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- see docblock: nonce omitted by design for nopriv+cached-page compatibility.
		$count = isset( $_POST['count'] ) ? absint( wp_unslash( $_POST['count'] ) ) : 1;

		$this->record_daily_views( $count );

		wp_send_json_success();
	}

	/**
	 * Increment the daily views counter.
	 *
	 * Separated from handle_daily_views() to allow unit testing
	 * without triggering wp_send_json_success() / die().
	 *
	 * @param int $count Number of views to add.
	 * @return bool Whether the increment was successful.
	 */
	public function record_daily_views( $count ) {
		if ( ! apply_filters( 'ababil_player_pro_daily_views_enabled', true ) ) {
			return false;
		}

		$count = min( absint( $count ), self::MAX_VIEWS_PER_REQUEST );

		if ( $count < 1 ) {
			return false;
		}

		$tz    = wp_timezone();
		$now   = new \DateTime( 'now', $tz );
		$today = $now->format( 'Y-m-d' );
		$views = get_transient( self::DAILY_VIEWS_OPTION );
		$views = is_array( $views ) ? $views : array();

		$views[ $today ] = ( $views[ $today ] ?? 0 ) + $count;

		// Prune entries older than TTL to prevent unbounded growth.
		$cutoff = ( clone $now )->modify( '-' . (int) ( self::DAILY_VIEWS_TTL / 86400 ) . ' days' )->format( 'Y-m-d' );
		$views  = array_filter(
			$views,
			function ( $date ) use ( $cutoff ) {
				return $date >= $cutoff;
			},
			ARRAY_FILTER_USE_KEY
		);

		return set_transient( self::DAILY_VIEWS_OPTION, $views, self::DAILY_VIEWS_TTL );
	}
}

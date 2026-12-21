<?php
/**
 * Plugin Name: Ababil Player Pro
 * Plugin URI: https://github.com/aamirpali
 * Description: A beautiful, fast media player for WordPress.
 * Version: 4.6.33
 * Author: Ababil
 * Author URI: https://ameerbaksh.in
 * Update URI: https://github.com/aamirpali
 * Text Domain: ababil-player-pro
 * Tags: video, lms, hls
 * Domain Path: /languages
 * Requires at least: 6.5
 * Tested up to: 7.2
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 *
 * @package AbabilPlayerPro
 */

use AbabilPlayerPro\Factory;
use AbabilPlayerPro\Controller;
use AbabilPlayerPro\Requirements;
use AbabilPlayerPro\Dice\Dice as Container;

// Don't do anything if called directly.
if ( ! \defined( 'ABSPATH' ) || ! \defined( 'WPINC' ) ) {
	exit;
}

if ( file_exists( __DIR__ . '/vendor/autoload.php' ) ) {
	require_once __DIR__ . '/vendor/autoload.php';
}

/**
 * The code that runs during plugin activation
 */
register_activation_hook(
	__FILE__,
	function () {
		AbabilPlayerPro\Activator::activate();
	}
);

register_deactivation_hook(
	__FILE__,
	function () {
		wp_clear_scheduled_hook( 'ababil_player_pro_cleanup_email_submission_trash' );
		wp_clear_scheduled_hook( AbabilPlayerPro\Services\OAuth\Module::GC_HOOK );
	}
);

register_uninstall_hook( __FILE__, 'ababil_player_pro_uninstall' );

/**
 * Uninstall hook callback.
 *
 * @return void
 */
function ababil_player_pro_uninstall() {
	AbabilPlayerPro\Deactivator::uninstall();
}

// Plugin constants.
// Keep in step with the Version header above. Without it, code that needs the
// version has to parse this file's header on every request.
define( 'ABABIL_PLAYER_PRO_VERSION', '4.6.33' );
define( 'ABABIL_PLAYER_PRO_PLUGIN_FILE', __FILE__ );
define( 'ABABIL_PLAYER_PRO_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'ABABIL_PLAYER_PRO_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );

/**
 * Register empty analytics endpoints.
 *
 * The dashboard ships analytics widgets, but this build does not include the
 * tracking backend. Answer with empty data so the widgets render their normal
 * "No Stats Available" state instead of throwing 404 errors.
 */
add_action(
	'rest_api_init',
	function () {
		$permission = static function () {
			return current_user_can( 'manage_options' );
		};

		$empty_list = static function () {
			$response = new WP_REST_Response( array(), 200 );
			$response->header( 'X-WP-Total', 0 );
			$response->header( 'X-WP-TotalPages', 0 );
			return $response;
		};

		register_rest_route(
			'ababil-player-pro/v1',
			'/analytics/views',
			array(
				'methods'             => 'GET',
				'callback'            => $empty_list,
				'permission_callback' => $permission,
			)
		);

		register_rest_route(
			'ababil-player-pro/v1',
			'/analytics/watch-time',
			array(
				'methods'             => 'GET',
				'callback'            => static function () {
					return new WP_REST_Response( array( 'data' => array(), 'average' => 0 ), 200 );
				},
				'permission_callback' => $permission,
			)
		);

		foreach ( array( '/analytics/top-videos', '/analytics/top-users' ) as $route ) {
			register_rest_route(
				'ababil-player-pro/v1',
				$route,
				array(
					'methods'             => 'GET',
					'callback'            => $empty_list,
					'permission_callback' => $permission,
				)
			);
		}
	}
);

if ( ! function_exists( 'ababil_player_pro_plugin' ) ) {
	/**
	 * Initialize the plugin.
	 *
	 * @return void
	 */
	function ababil_player_pro_plugin() {
		// Check plugin requirements.
		$requirements = new Requirements();
		if ( $requirements->check() ) {
			$container = new Container();
			$factory   = new Factory( $container );
			$container = $container->addRules( $factory->getRules() );
			$plugin    = $container->create( Controller::class );
			$plugin->run();
		}
	}
	ababil_player_pro_plugin();
}

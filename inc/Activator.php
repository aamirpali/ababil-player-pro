<?php
/**
 * Plugin activation hook implementation.
 *
 * @package AbabilPlayerPro
 */

namespace AbabilPlayerPro;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Files;
use AbabilPlayerPro\Database\Migrations;
use AbabilPlayerPro\Services\FeatureAnnounce;

/**
 * Runs migrations and one-time setup tasks on plugin activation.
 */
class Activator {

	/**
	 * Activation callback.
	 *
	 * @return void
	 */
	public static function activate() {
		// Run migrations.
		Migrations::run();

		// File stuff.
		$activator = new Files();
		$activator->addPrivateFolder();

		/**
		 * Reset rewrite rules to avoid go to permalinks page
		 * through deleting the database options to force WP to do it
		 * because of on activation not work well flush_rewrite_rules()
		 */
		delete_option( 'rewrite_rules' );

		// Set transient for onboarding redirect on first activation.
		set_transient( 'ababil_player_pro_activation_redirect', true, 30 );

		// Mark what version this install started on, so FeatureAnnounce can tell a
		// brand new install from a site that updated into this release. Only stamp a
		// site that has never finished onboarding: deactivate → update → reactivate
		// is a normal path, and stamping there would mark an established site as
		// caught up and swallow the announcement it is the whole point of.
		if ( false === get_option( FeatureAnnounce::SEEN_VERSION_OPTION, false )
			&& 'yes' !== get_option( 'ababil_player_pro_onboarding_completed', 'no' ) ) {
			update_option( FeatureAnnounce::SEEN_VERSION_OPTION, ABABIL_PLAYER_PRO_VERSION );
		}
	}
}

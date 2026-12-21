<?php
/**
 * Plugin deactivation and uninstall handler.
 *
 * @package AbabilPlayerPro
 */

namespace AbabilPlayerPro;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Database\Table;
use AbabilPlayerPro\Database\Visits;
use AbabilPlayerPro\Database\Presets;
use AbabilPlayerPro\Database\Videos;
use AbabilPlayerPro\Database\AudioPresets;
use AbabilPlayerPro\Database\EmailCollection;
use AbabilPlayerPro\Database\Webhooks;
use AbabilPlayerPro\Models\ReusableVideo;
use AbabilPlayerPro\Services\OAuth\Storage\Schema;
use AbabilPlayerPro\Services\Usage;

/**
 * Class Deactivator
 *
 * Handles plugin data cleanup on uninstall.
 */
class Deactivator {

	/**
	 * Handle plugin uninstall based on user settings.
	 *
	 * @return void
	 */
	public static function uninstall() {
		// Get plugin settings.
		$uninstall_settings = get_option( 'ababil_player_pro_uninstall' );

		// Uninstall all data on delete if selected.
		if ( isset( $uninstall_settings['uninstall_data'] ) && $uninstall_settings['uninstall_data'] ) {
			self::delete_data_on_uninstall();
		}
	}

	/**
	 * Delete all plugin data from the database.
	 *
	 * @return void
	 */
	public static function delete_data_on_uninstall() {
		// License.
		delete_option( 'ababil_player_pro_license' );
		delete_option( 'ababil_player_pro_license_data' );

		// Settings.
		delete_option( 'ababil_player_pro_analytics' );
		delete_option( 'ababil_player_pro_google_analytics' );
		delete_option( 'ababil_player_pro_branding' );
		delete_option( 'ababil_player_pro_bunny_keys' );
		delete_option( 'ababil_player_pro_bunny_storage_zones' );
		delete_option( 'ababil_player_pro_bunny_pull_zones' );
		delete_option( 'ababil_player_pro_bunny_uid' );
		delete_option( 'ababil_player_pro_instant_video_width' );
		delete_option( 'ababil_player_pro_media_hub_sync_default' );

		// Notices.
		delete_option( 'ababil_player_pro_dismissed_notice_nginx_rules' );
		delete_option( 'ababil_player_pro_ababil_player_pro_bunny_uid' );
		delete_option( 'ababil_player_pro_dismissed_notice_ababil_player_pro_reusable_notice' );

		// Uninstall option.
		delete_option( 'ababil_player_pro_uninstall' );

		// Onboarding data (may contain the subscriber's name and email).
		delete_option( 'ababil_player_pro_onboarding_user_info' );
		delete_option( 'ababil_player_pro_subscribers' );
		delete_option( 'ababil_player_pro_onboarding_completed' );
		delete_option( 'ababil_player_pro_onboarding_result' );
		delete_option( 'ababil_player_pro_onboarding_skipped_step' );
		delete_site_option( 'ababil-player-pro_usage_optin' );

		// Tables.
		delete_option( 'ababil_preset_seed_version' );
		delete_option( 'ababil_player_pro_preset_seed_version' );
		delete_option( 'ababil_player_pro_visits_database_version' );
		delete_option( 'ababil_player_pro_videos_database_version' );
		delete_option( 'ababil_player_pro_presets_database_version' );
		delete_option( 'ababil_zone_token' );
		delete_option( 'ababil_player_pro_visits_upgrade_version' );
		delete_option( 'ababil_player_pro_pro_update_performance' );
		delete_option( 'ababil_player_pro_audio_presets_database_version' );
		delete_option( 'ababil_player_pro_email_collection_database_version' );
		delete_option( 'ababil_audio_preset_seed_version' );
		delete_option( 'ababil_player_pro_audio_preset_seed_version' );

		// AI abilities / MCP + the OAuth server behind it.
		delete_option( 'ababil_player_pro_mcp' );
		if ( class_exists( Schema::class ) ) {
			Schema::uninstall();
		}

		// Delete our tables.
		$table = new Table();
		( new Visits( $table ) )->uninstall();
		( new Presets( $table ) )->uninstall();
		( new AudioPresets( $table ) )->uninstall();
		( new Videos( $table ) )->uninstall();
		( new EmailCollection( $table ) )->uninstall();
		( new Webhooks( $table ) )->uninstall();

		// Scheduled events.
		wp_clear_scheduled_hook( 'ababil_player_pro_cleanup_email_submission_trash' );
		wp_clear_scheduled_hook( \AbabilPlayerPro\Services\OAuth\Module::GC_HOOK );

		// Daily views KPI tracking.
		delete_transient( Usage::DAILY_VIEWS_OPTION );
		delete_transient( 'ababil_player_pro_state_events_checked' );
		delete_transient( 'ababil_player_pro_license_state' );
		delete_transient( 'ababil_player_pro_pro_license_just_activated' );
		delete_transient( 'ababil_player_pro_pro_license_just_deactivated' );
		delete_transient( 'ababil_player_pro_activation_redirect' );

		// Feature announcements.
		delete_option( 'ababil_player_pro_seen_version' );
		delete_option( 'ababil_player_pro_pending_announcement' );
		delete_metadata( 'user', 0, 'ababil_player_pro_dismissed_announcements', '', true );

		// Naming migration flag.
		delete_option( 'ababil_player_pro_media_post_type_migrated' );

		// Legacy options from libraries the plugin no longer bundles.
		delete_option( 'ababil_player_pro_tracked_version' );
		delete_option( 'ababil-player-pro_usage_events_pending' );
		delete_option( 'ababil-player-pro_usage_events_pushed' );
		delete_option( 'astra_notices_allowed' );
		delete_option( 'allowed_astra_notices' );
		delete_option( 'bsf_product_referers' );

		// Delete all reusable videos.
		$videos     = new ReusableVideo();
		$all_videos = $videos->all( array( 'fields' => 'ids' ) );
		foreach ( $all_videos as $video_id ) {
			wp_delete_post( $video_id, true );
		}
	}
}

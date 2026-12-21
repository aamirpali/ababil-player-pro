<?php
/**
 * Admin Notices.
 *
 * @package AbabilPlayerPro\Services
 */

namespace AbabilPlayerPro\Services;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Support\Utility;

	/**
	 * Admin Notices.
	 */
class AdminNotices {

	/**
	 * Nonce action shared between the dismiss link generator and dismiss() handler.
	 */
	const DISMISS_NONCE_ACTION = 'ababil-dismiss-notice';

	/**
	 * Exact notice keys allowed to be dismissed via ?ababil_action=dismiss_notices.
	 * Pairs with DISMISSABLE_NOTICE_PREFIXES for keys with a dynamic suffix.
	 *
	 * Allowlisting prevents an attacker (or a stray link) from polluting wp_options
	 * with arbitrary `ababil_player_pro_dismissed_notice_<anything>` keys.
	 */
	const DISMISSABLE_NOTICES = array(
		'nginx_rules',
		'ababil_player_pro_reusable_notice',
	);

	/**
	 * Allowed key prefixes; the suffix must match a digits-and-dots pattern (e.g. semver).
	 */
	const DISMISSABLE_NOTICE_PREFIXES = array(
		'player_recommended_version_',
	);

	/**
	 * Register the admin notices.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_init', array( $this, 'dismiss' ) );
		add_action( 'admin_head', array( $this, 'suppressForeignNotices' ) );
	}

	/**
	 * Remove third-party admin notices on PP pages.
	 *
	 * Runs on admin_head (before admin_notices fires) so we can safely
	 * unset non-PP callbacks directly from $wp_filter without re-add timing issues.
	 */
	public function suppressForeignNotices() {
		if ( ! Utility::isAbabilPlayerProPage() ) {
			return;
		}

		global $wp_filter;

		if ( ! isset( $wp_filter['admin_notices'] ) ) {
			return;
		}

		foreach ( $wp_filter['admin_notices']->callbacks as $priority => $hooks ) {
			foreach ( $hooks as $id => $hook ) {
				$cb    = $hook['function'];
				$class = null;

				if ( is_array( $cb ) && is_object( $cb[0] ) ) {
					$class = get_class( $cb[0] );
				} elseif ( is_array( $cb ) && is_string( $cb[0] ) ) {
					$class = $cb[0];
				}

				// Keep only AbabilPlayerPro\ namespace callbacks; unset everything else.
				if ( ! $class || strncmp( $class, 'AbabilPlayerPro\\', 13 ) !== 0 ) {
					unset( $wp_filter['admin_notices']->callbacks[ $priority ][ $id ] );
				}
			}
		}
	}

	/**
	 * Check if the notice is dismissed.
	 *
	 * @param string $name Notice name.
	 * @return bool
	 */
	public static function isDismissed( $name ) {
		return (bool) get_option( 'ababil_player_pro_dismissed_notice_' . sanitize_text_field( $name ), false );
	}

	/**
	 * Dismiss the notice.
	 *
	 * @return void
	 */
	public function dismiss() {
		if ( ! current_user_can( 'install_plugins' ) ) {
			return;
		}

		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- nonce verified below.
		if ( ! isset( $_GET['ababil_action'] ) || 'dismiss_notices' !== $_GET['ababil_action'] ) {
			return;
		}

		$notice = ! empty( $_GET['ababil_notice'] ) ? sanitize_text_field( wp_unslash( $_GET['ababil_notice'] ) ) : '';
		if ( ! $notice || ! self::is_dismissable_notice( $notice ) ) {
			return;
		}

		$nonce = isset( $_GET['_wpnonce'] ) ? sanitize_text_field( wp_unslash( $_GET['_wpnonce'] ) ) : '';
		// phpcs:enable WordPress.Security.NonceVerification.Recommended
		if ( ! wp_verify_nonce( $nonce, self::DISMISS_NONCE_ACTION ) ) {
			return;
		}

		update_option( 'ababil_player_pro_dismissed_notice_' . $notice, 1 );
	}

	/**
	 * Whether a notice key is in the allowlist of dismissable notices.
	 *
	 * @param string $notice Notice key (already sanitized).
	 * @return bool
	 */
	private static function is_dismissable_notice( $notice ) {
		if ( in_array( $notice, self::DISMISSABLE_NOTICES, true ) ) {
			return true;
		}
		foreach ( self::DISMISSABLE_NOTICE_PREFIXES as $prefix ) {
			if ( 0 === strncmp( $notice, $prefix, strlen( $prefix ) ) ) {
				$suffix = substr( $notice, strlen( $prefix ) );
				if ( '' !== $suffix && 1 === preg_match( '/^[0-9.]+$/', $suffix ) ) {
					return true;
				}
			}
		}
		return false;
	}
}

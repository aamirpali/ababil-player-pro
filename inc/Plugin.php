<?php
/**
 * Plugin main class file.
 *
 * @package AbabilPlayerPro
 */

namespace AbabilPlayerPro;

/**
 * Main Plugin class.
 */
class Plugin {
	/**
	 * Required versions for features.
	 *
	 * @var array
	 */
	protected const REQUIRED_VERSIONS = array(
		'popups' => '3.0.0',
	);

	/**
	 * Check if pro version is enabled AND licensed.
	 *
	 * In wp-env tests, defining `ABABIL_TESTSUITE` short-circuits the license
	 * check so unrelated Pro feature tests don't have to seed license state.
	 * To exercise the actual license-validity path inside a test, opt in via:
	 *
	 *     add_filter( 'ababil_player_pro_force_license_check', '__return_true' );
	 *
	 * @return bool
	 */
	protected function isPro() {
		// Ababil Player Pro: every feature is included, no license gate.
		return true;
	}

	/**
	 * Get the required pro version.
	 *
	 * @return string
	 */
	protected function requiredProVersion() {
		return '0.0.3';
	}

	/**
	 * Get the required pro version for a feature.
	 *
	 * @param string $feature Feature name to check.
	 * @return string
	 */
	protected function requiredProVersionForFeature( $feature ) {
		return self::REQUIRED_VERSIONS[ $feature ];
	}

	/**
	 * Get the version from plugin data
	 *
	 * @return string
	 */
	protected function version() {
		// Load version from plugin data.
		if ( ! \function_exists( 'get_plugin_data' ) ) {
			require_once \ABSPATH . 'wp-admin/includes/plugin.php';
		}

		return \get_plugin_data( ABABIL_PLAYER_PRO_PLUGIN_FILE, false, false )['Version'];
	}

	/**
	 * Get the current pro version.
	 *
	 * @return string|false
	 */
	protected function proVersion() {
		if ( ! $this->isPro() ) {
			return false;
		}
		if ( class_exists( '\AbabilPlayerPro\Pro\Plugin' ) ) {
			return \AbabilPlayerPro\Pro\Plugin::version();
		}
		return false;
	}

	/**
	 * Check if pro version meets minimum required version for a feature.
	 *
	 * @param string $feature Feature name to check.
	 * @return bool
	 */
	protected function hasRequiredProVersion( $feature ) {
		// get the required version for the feature.
		$required_versions = $this->requiredProVersionForFeature( $feature );

		// The feature does not exist.
		if ( empty( $required_versions ) ) {
			return false;
		}

		// get the pro version.
		$pro_version = $this->proVersion();

		// Pro version is not set (not installed).
		if ( ! $pro_version ) {
			return false;
		}

		// Compare the pro version with the required version.
		return version_compare( $pro_version, $required_versions, '>=' );
	}


	/**
	 * Static Facade Accessor
	 *
	 * @param string $method Method to call.
	 * @param mixed  $params Method params.
	 *
	 * @return mixed
	 */
	public static function __callStatic( $method, $params ) {
		return call_user_func_array( array( new static(), $method ), $params );
	}
}

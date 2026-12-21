<?php
/**
 * Registers the Ababil Player Pro Divi Builder extension.
 *
 * @package AbabilPlayerPro
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Ababil Player Pro Divi Builder extension.
 */
class AbabilDiviExtension extends DiviExtension {


	/**
	 * The gettext domain for the extension's translations.
	 *
	 * @since 1.0.0
	 *
	 * @var string
	 */
	public $gettext_domain = 'ababil-player-pro';

	/**
	 * The extension's WP Plugin name.
	 *
	 * @since 1.0.0
	 *
	 * @var string
	 */
	public $name = 'ababil-player-pro';

	/**
	 * The extension's version
	 *
	 * @since 1.0.0
	 *
	 * @var string
	 */
	public $version = '1.0.0';

	/**
	 * AbabilDiviExtensions constructor.
	 *
	 * @param string $name The extension name.
	 * @param array  $args Optional extension arguments.
	 */
	public function __construct( $name = 'ababil-player-pro', $args = array() ) {
		$this->plugin_dir     = plugin_dir_path( __FILE__ );
		$this->plugin_dir_url = plugin_dir_url( $this->plugin_dir );

		parent::__construct( $name, $args );
	}

	/**
	 * Enqueues minified, production javascript bundles.
	 *
	 * @since 3.1
	 */
	protected function _enqueue_bundles() {
	}

	/**
	 * Enqueues backend styles.
	 *
	 * @return void
	 */
	protected function _enqueue_backend_styles() {
	}

	/**
	 * Enqueues scripts on the wp_enqueue_scripts hook.
	 *
	 * @return void
	 */
	public function wp_hook_enqueue_scripts() {
	}
}

new AbabilDiviExtension();

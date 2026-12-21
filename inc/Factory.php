<?php
/**
 * DI container factory and rules.
 *
 * @package AbabilPlayerPro
 */

namespace AbabilPlayerPro;

use AbabilPlayerPro\Plugin;
use AbabilPlayerPro\Attachment;
use AbabilPlayerPro\Controller;
use AbabilPlayerPro\Support\Block;
use AbabilPlayerPro\Services\Scripts;
// Disabled import: AbabilPlayerPro\Services\BunnyCDN class does not exist.
// Reference only: use AbabilPlayerPro\Services\BunnyCDN.
use AbabilPlayerPro\Services\Settings;
use AbabilPlayerPro\Services\AdminNotices;
use AbabilPlayerPro\Services\Usage;

/**
 * Builds the DICE container rules and the plugin component list.
 */
class Factory {

	const SHARED = array( 'shared' => true );

	/**
	 * DICE container instance (provides the INSTANCE marker).
	 *
	 * @var mixed
	 */
	public $instance;

	/**
	 * Constructor.
	 *
	 * @param mixed $instance DICE container instance.
	 */
	public function __construct( $instance ) {
		$this->instance = $instance;
	}

	/**
	 * Whether the Pro plugin is active.
	 *
	 * @return bool
	 */
	public function isPro() {
		return Plugin::isPro();
	}

	/**
	 * Retrieves the rules for setting up the plugin.
	 *
	 * @since 2.1.0
	 *
	 * @return array
	 */
	public function getRules() {
		return array(
			Visits::class         => self::SHARED,
			ReusableVideos::class => self::SHARED,
			AdminNotices::class   => self::SHARED,
			Usage::class          => self::SHARED,

			Settings::class       => array(
				'constructParams' => array(
					$this->isPro(),
				),
			),

			Attachment::class     => array(
				'constructParams' => array(
					$this->isPro(),
				),
			),

			// Blocks.
			Block::class          => array(
				'constructParams' => array(
					$this->isPro(),
					$this->getPluginVersion( ABABIL_PLAYER_PRO_PLUGIN_FILE ),
				),
			),

			// Plugin controller.
			Controller::class     => array(
				'constructParams' => array( $this->getComponents() ),
			),

			Scripts::class        => array(
				'shared'          => true,
				'constructParams' => array(
					$this->isPro(),
					$this->getPluginVersion( ABABIL_PLAYER_PRO_PLUGIN_FILE ),
				),
			),
		);
	}

	/**
	 * Retrieves the plugin version.
	 *
	 * @param  string $plugin_file The full plugin path.
	 *
	 * @return string
	 */
	protected function getPluginVersion( $plugin_file ) {
		// Load version from plugin data.
		if ( ! \function_exists( 'get_plugin_data' ) ) {
			require_once \ABSPATH . 'wp-admin/includes/plugin.php';
		}

		return \get_plugin_data( $plugin_file, false, false )['Version'];
	}

	/**
	 * Retrieves the list of plugin components run during normal operations
	 * (i.e. not including the Uninstallation component).
	 */
	public function getComponents() {
		$config     = require_once 'config/app.php';
		$components = $config['components'];
		$components = array_merge( $components, $config['pro_components'] );

		return $this->formatComponents( $components );
	}

	/**
	 * Formats components to use in DICE.
	 *
	 * @param array $components Component class names.
	 * @return array
	 */
	public function formatComponents( $components = array() ) {
		$formatted = array();

		if ( ! $components ) {
			return array();
		}

		foreach ( array_filter( $components ) as $component ) {
			$formatted[] = array( $this->instance::INSTANCE => $component );
		}
		return $formatted;
	}
}

<?php

namespace AbabilPlayerPro\Integrations\BeaverBuilder;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Models\ReusableVideo;
use AbabilPlayerPro\Integrations\BeaverBuilder\ReusableVideoModule\Module;


class BeaverBuilder {

	public function register() {
		add_action( 'init', array( $this, 'module' ) );
	}

	/**
	 * Register module
	 *
	 * @return void
	 */
	public function module() {
		if ( ! class_exists( '\FLBuilder' ) ) {
			return;
		}

		define( 'ABABIL_PLAYER_PRO_BB_DIR', plugin_dir_path( __FILE__ ) );
		define( 'ABABIL_PLAYER_PRO_BB_URL', plugins_url( '/', __FILE__ ) );

		\FLBuilder::register_module( Module::class, Module::getSettings() );
	}
}

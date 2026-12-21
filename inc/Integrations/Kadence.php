<?php

namespace AbabilPlayerPro\Integrations;

defined( 'ABSPATH' ) || exit;

class Kadence {

	public function register() {
		add_filter( 'ababil_player_pro_default_color', array( $this, 'defaultColor' ) );
	}

	public function defaultColor( $color ) {
		if ( function_exists( '\Kadence\kadence' ) ) {
			return \Kadence\kadence()->palette_option( 'palette1' );
		}
		return $color;
	}
}

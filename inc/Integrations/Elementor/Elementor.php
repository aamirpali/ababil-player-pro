<?php

namespace AbabilPlayerPro\Integrations\Elementor;

defined( 'ABSPATH' ) || exit;

class Elementor {

	public function register() {
		add_action( 'elementor/widgets/register', array( $this, 'widget' ) );
	}

	public function widget( $widgets_manager ) {
		$widgets_manager->register( new ReusableVideoWidget() );
	}
}

<?php
/**
 * Global template helper functions.
 *
 * No ABSPATH guard here: this file is eagerly loaded via Composer's `autoload.files`
 * (vendor/autoload.php), so an exit() would abort every CLI/PHPUnit run. It only
 * declares a function and has no side effects on direct access.
 *
 * @package AbabilPlayerPro
 */

if ( ! function_exists( 'ababil_player_pro' ) ) :
	/**
	 * Renders the Ababil Player Pro shortcode for a given media item.
	 *
	 * @param int|string $id Media item ID.
	 * @return string Rendered shortcode output.
	 */
	function ababil_player_pro( $id ) {
		return do_shortcode( '[ababil_player_pro id=' . absint( $id ) . ']' );
	}
endif;

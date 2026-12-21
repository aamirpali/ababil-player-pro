<?php
/**
 * Reusable Video Block Class
 *
 * @package AbabilPlayerPro\Blocks
 */

namespace AbabilPlayerPro\Blocks;

defined( 'ABSPATH' ) || exit;

/**
 * Reusable Edit Block Class
 */
class ReusableEditBlock {

	/**
	 * Register Block
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'init', array( $this, 'registerBlockType' ) );
	}

	/**
	 * Register the block type.
	 *
	 * @return void
	 */
	public function registerBlockType() {
		register_block_type(
			ABABIL_PLAYER_PRO_PLUGIN_DIR . 'src/admin/blocks/blocks/reusable-edit',
		);
	}
}

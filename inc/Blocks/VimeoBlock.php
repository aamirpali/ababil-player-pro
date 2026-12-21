<?php
/**
 * Vimeo Block.
 *
 * @package AbabilPlayerPro\Blocks
 */

namespace AbabilPlayerPro\Blocks;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Support\Block;

/**
 * Vimeo Block.
 */
class VimeoBlock extends Block {

	/**
	 * Block name.
	 *
	 * @var string
	 */
	protected $name = 'vimeo';

	/**
	 * Register the block type.
	 *
	 * @return void
	 */
	public function registerBlockType() {
		register_block_type(
			ABABIL_PLAYER_PRO_PLUGIN_DIR . 'src/admin/blocks/blocks/vimeo',
			array(
				'render_callback' => array( $this, 'html' ),
			)
		);
	}
}

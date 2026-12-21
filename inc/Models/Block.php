<?php
/**
 * Block model.
 *
 * @package AbabilPlayerPro\Models
 */

namespace AbabilPlayerPro\Models;

defined( 'ABSPATH' ) || exit;

/**
 * Block model.
 */
class Block {
	/**
	 * Get the block types.
	 *
	 * @return array The block types.
	 */
	public static function getBlockTypes() {
		return apply_filters(
			'ababil_player_pro_registered_block_types',
			array(
				'ababil-player-pro/reusable-display',
				'ababil-player-pro/self-hosted',
				'ababil-player-pro/vimeo',
				'ababil-player-pro/youtube',
				'ababil-player-pro/bunny',
				'ababil-player-pro/audio',
				'ababil-player-pro/playlist',
				'ababil-player-pro/popup',
			)
		);
	}
}

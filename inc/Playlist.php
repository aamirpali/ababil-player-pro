<?php
namespace AbabilPlayerPro;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Services\ReusableVideos;
use AbabilPlayerPro\Blocks\AudioBlock;
use AbabilPlayerPro\Blocks\SelfHostedBlock;
use AbabilPlayerPro\Blocks\VimeoBlock;
use AbabilPlayerPro\Blocks\YouTubeBlock;
use AbabilPlayerPro\Pro\Blocks\BunnyCDNBlock;

class Playlist {

	/**
	 * Parses the attributes with respect to the provider.
	 *
	 * @param string $block_name Block name.
	 * @param array  $attributes Attributes of the block.
	 *
	 * @return array
	 */
	public function parsed_attributes( $block_name, $attributes ) {
		$attributes = wp_parse_args(
			$attributes,
			array(
				'id'                             => '',
				'src'                            => '',
				'title'                          => '',
				'provider'                       => '',
				'class'                          => '',
				'custom_field'                   => '',
				'poster'                         => '',
				'preload'                        => 'auto',
				'preset'                         => 0,
				'autoplay'                       => false,
				'plays_inline'                   => false,
				'chapters'                       => array(),
				'overlays'                       => array(),
				'tracks'                         => array(),
				'muted_autoplay_preview'         => false,
				'muted_autoplay_caption_preview' => false,
			),
		);

		switch ( $block_name ) {
			case 'ababil-player-pro/self-hosted':
				return ( new SelfHostedBlock() )->getAttributes( $attributes, '' );

			case 'ababil-player-pro/youtube':
				return ( new YouTubeBlock() )->getAttributes( $attributes, '' );

			case 'ababil-player-pro/vimeo':
				return ( new VimeoBlock() )->getAttributes( $attributes, '' );

			case 'ababil-player-pro/bunny':
				return class_exists( BunnyCDNBlock::class ) ? ( new BunnyCDNBlock() )->getAttributes( $attributes, '' ) : '';

			case 'ababil-player-pro/audio':
				return ( new AudioBlock() )->getAttributes( $attributes, '' );
		}
	}
}

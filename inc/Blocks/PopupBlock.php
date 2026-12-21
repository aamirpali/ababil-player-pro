<?php
/**
 * Popup block.
 *
 * @package AbabilPlayerPro\Blocks
 */

namespace AbabilPlayerPro\Blocks;

defined( 'ABSPATH' ) || exit;

/**
 * Popup block.
 */
class PopupBlock {
	/**
	 * Register the block type.
	 */
	public function register() {
		if ( ! file_exists( ABABIL_PLAYER_PRO_PLUGIN_DIR . 'src/admin/blocks/blocks/popup' ) ) {
			return;
		}

		add_action( 'init', array( $this, 'register_block' ) );
	}

	/**
	 * Registers the popup block with WordPress.
	 */
	public function register_block() {
		register_block_type(
			ABABIL_PLAYER_PRO_PLUGIN_DIR . 'src/admin/blocks/blocks/popup',
			array(
				'render_callback' => array( $this, 'render_block' ),
			)
		);
	}

	/**
	 * Renders the block content for the popup block.
	 *
	 * @param array  $attributes The block attributes.
	 * @param string $content    The block content.
	 *
	 * @return string The rendered HTML for the block.
	 */
	public function render_block( $attributes, $content ) {
		// Script modules have no wp_set_script_translations() equivalent, so the
		// announcement is translated here and read from the store by popup.js.
		wp_interactivity_state(
			'ababil-player-pro/popup',
			array(
				'dialogOpenedText' => __( 'Ababil Popup dialog opened.', 'ababil-player-pro' ),
			)
		);

		ob_start(); ?>
		<div 
		<?php
		echo wp_kses_data(
			get_block_wrapper_attributes(
				array(
					'class'               => 'ababil-popup',
					'data-wp-interactive' => 'ababil-player-pro/popup',
				)
			)
		);
		?>
		<?php
		echo wp_kses_data(
			wp_interactivity_data_wp_context(
				array(
					'id' => $attributes['popupId'] ?? null,
				)
			)
		);
		?>
		>
			<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
		<?php
		return ob_get_clean();
	}
}

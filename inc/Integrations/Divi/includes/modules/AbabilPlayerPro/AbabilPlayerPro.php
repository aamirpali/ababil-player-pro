<?php
/**
 * Ababil Player Pro Divi Builder module.
 *
 * @package AbabilPlayerPro
 */

use AbabilPlayerPro\Services\Scripts;
use AbabilPlayerPro\Models\ReusableVideo;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Divi Builder module for rendering Ababil Player Pro media.
 */
class DiviAbabilPlayerPro extends ET_Builder_Module {

	/**
	 * The module slug.
	 *
	 * @var string
	 */
	public $slug = 'prpl_ababil_player_pro';

	/**
	 * Whether the Visual Builder is supported.
	 *
	 * @var string
	 */
	public $vb_support = 'on';

	/**
	 * The module credits.
	 *
	 * @var array
	 */
	protected $module_credits = array(
		'module_uri' => '',
		'author'     => '',
		'author_uri' => '',
	);

	/**
	 * Initializes the module.
	 *
	 * @return void
	 */
	public function init() {
		$this->name = esc_html__( 'Ababil Player Pro Media', 'ababil-player-pro' );
		// TODO: add icon support.
	}

	/**
	 * Returns the module fields configuration.
	 *
	 * @return array
	 */
	public function get_fields() {
		return array(
			'video_id'     => array(
				'label'           => esc_html__( 'Choose Media', 'ababil-player-pro' ),
				'type'            => 'prpl_video_selector',
				'option_category' => 'basic_option',
				'description'     => esc_html__( 'Select from the media hub.', 'ababil-player-pro' ),
				'toggle_slug'     => 'image_video', // See https://www.elegantthemes.com/documentation/developers/divi-module/module-settings-groups/.
			),
			'url_override' => array(
				'label'           => esc_html__( 'Dynamic URL Override', 'ababil-player-pro' ),
				'type'            => 'text',
				'description'     => esc_html__( 'Please choose media above before selecting dynamic URL override.', 'ababil-player-pro' ),
				'dynamic_content' => 'text',
				'option_category' => 'basic_option',
				'toggle_slug'     => 'image_video',
			),
		);
	}

	/**
	 * Returns the advanced fields configuration.
	 *
	 * See https://www.elegantthemes.com/documentation/developers/divi-module/advanced-field-types-for-module-settings/.
	 *
	 * @return array
	 */
	public function get_advanced_fields_config() {
		return array(
			'background'   => false,
			'link_options' => false,
		);
	}

	/**
	 * Renders the module output.
	 *
	 * @param array       $attrs       The module attributes.
	 * @param string|null $content     The module content.
	 * @param string|null $render_slug The render slug.
	 * @return string|null The rendered markup, or null when nothing renders.
	 */
	public function render( $attrs, $content = null, $render_slug = null ) {
		// Global is the most reliable between page builders.
		global $load_ababil_js;
		$load_ababil_js = true;
		( new Scripts() )->blockAssets(); // Enqueue block assets.

		$video     = new ReusableVideo( $this->props['video_id'] );
		$overrides = array();
		if ( $this->props['url_override'] ) {
			$overrides['src'] = $this->props['url_override'];
		}
		$render = $video->renderBlock( $overrides );
		return $render ? $render : null;
	}
}

new DiviAbabilPlayerPro();

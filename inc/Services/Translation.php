<?php
/**
 * Translation.
 *
 * @package AbabilPlayerPro\Services
 */

namespace AbabilPlayerPro\Services;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Models\Setting;
use AbabilPlayerPro\Contracts\Service;

/**
 * Translation.
 */
class Translation implements Service {

	/**
	 * Preset name translations.
	 *
	 * @var array
	 */
	protected $preset_name_translations = array();

	/**
	 * Register the service.
	 *
	 * @return void
	 */
	public function register() {
		add_filter( 'ababil_player_pro/ababil_player_pro_presets/data', array( $this, 'translateDefaultPresets' ) );
		add_action( 'init', array( $this, 'loadPluginTextDomain' ), 0 );
		add_action( 'init', array( $this, 'initPresetTranslations' ), 0 );
	}

	/**
	 * This is needed for Loco translate to work properly.
	 *
	 * @return void
	 */
	public function loadPluginTextDomain() {
		load_plugin_textdomain( 'ababil-player-pro', false, dirname( plugin_basename( ABABIL_PLAYER_PRO_PLUGIN_FILE ) ) . '/languages' );
	}

	/**
	 * Translate the default presets.
	 *
	 * @param object $preset Preset object.
	 * @return object
	 */
	public function translateDefaultPresets( $preset ) {
		if ( empty( $preset->is_locked ) ) {
			return $preset;
		}

		// Translate name.
		$preset->name = isset( $this->preset_name_translations[ $preset->slug ] ) ? $this->preset_name_translations[ $preset->slug ] : $preset->name;

		// Youtube options.
		if ( 'youtube' === $preset->slug ) {
			$preset->action_bar['text'] = __( 'Subscribe To Our YouTube Channel', 'ababil-player-pro' );
			// Unset action bar if no channel id.
			if ( ! Setting::get( 'youtube', 'channel_id' ) ) {
				unset( $preset->action_bar );
				return $preset;
			}
		}

		return $preset;
	}

	/**
	 * Get the i18n.
	 *
	 * @return array
	 */
	public static function geti18n() {
		return array(
			'skip'                 => __( 'Skip', 'ababil-player-pro' ),
			'rewatch'              => __( 'Rewatch', 'ababil-player-pro' ),
			'emailPlaceholder'     => __( 'Email address', 'ababil-player-pro' ),
			'emailDefaultHeadline' => __( 'Enter your email to play this episode.', 'ababil-player-pro' ),
			'emailError'           => __( 'Something went wrong. Please refresh the page and try again.', 'ababil-player-pro' ),
			'chapters'             => __( 'Chapters', 'ababil-player-pro' ),
			'show_chapters'        => __( 'Show Chapters', 'ababil-player-pro' ),
			'hide_chapters'        => __( 'Hide Chapters', 'ababil-player-pro' ),
			'restart'              => __( 'Restart', 'ababil-player-pro' ),
			/* translators: {seektime} is replaced with the number of seconds, e.g. "Rewind 10s" */
			'rewind'               => __( 'Rewind {seektime}s', 'ababil-player-pro' ),
			'play'                 => __( 'Play', 'ababil-player-pro' ),
			'pause'                => __( 'Pause', 'ababil-player-pro' ),
			/* translators: {seektime} is replaced with the number of seconds, e.g. "Forward 10s" */
			'fastForward'          => __( 'Forward {seektime}s', 'ababil-player-pro' ),
			'seek'                 => __( 'Seek', 'ababil-player-pro' ),
			/* translators: {currentTime} = current playback time, {duration} = total video length */
			'seekLabel'            => __( '{currentTime} of {duration}', 'ababil-player-pro' ),
			'played'               => __( 'Played', 'ababil-player-pro' ),
			'buffered'             => __( 'Buffered', 'ababil-player-pro' ),
			'currentTime'          => __( 'Current time', 'ababil-player-pro' ),
			'duration'             => __( 'Duration', 'ababil-player-pro' ),
			'volume'               => __( 'Volume', 'ababil-player-pro' ),
			'mute'                 => __( 'Mute', 'ababil-player-pro' ),
			'unmute'               => __( 'Unmute', 'ababil-player-pro' ),
			'enableCaptions'       => __( 'Enable captions', 'ababil-player-pro' ),
			'disableCaptions'      => __( 'Disable captions', 'ababil-player-pro' ),
			'download'             => __( 'Download', 'ababil-player-pro' ),
			'enterFullscreen'      => __( 'Enter fullscreen', 'ababil-player-pro' ),
			'exitFullscreen'       => __( 'Exit fullscreen', 'ababil-player-pro' ),
			'frameTitle'           => __( 'Player for {title}', 'ababil-player-pro' ),
			'captions'             => __( 'Captions', 'ababil-player-pro' ),
			'settings'             => __( 'Settings', 'ababil-player-pro' ),
			'pip'                  => __( 'PIP', 'ababil-player-pro' ),
			'menuBack'             => __( 'Go back to previous menu', 'ababil-player-pro' ),
			'speed'                => __( 'Speed', 'ababil-player-pro' ),
			'normal'               => __( 'Normal', 'ababil-player-pro' ),
			'quality'              => __( 'Quality', 'ababil-player-pro' ),
			'loop'                 => __( 'Loop', 'ababil-player-pro' ),
			'start'                => __( 'Start', 'ababil-player-pro' ),
			'end'                  => __( 'End', 'ababil-player-pro' ),
			'all'                  => __( 'All', 'ababil-player-pro' ),
			'reset'                => __( 'Reset', 'ababil-player-pro' ),
			'disabled'             => __( 'Disabled', 'ababil-player-pro' ),
			'enabled'              => __( 'Enabled', 'ababil-player-pro' ),
			'advertisement'        => __( 'Ad', 'ababil-player-pro' ),
			'qualityBadge'         => array(
				2160 => __( '4K', 'ababil-player-pro' ),
				1440 => __( 'HD', 'ababil-player-pro' ),
				1080 => __( 'HD', 'ababil-player-pro' ),
				720  => __( 'HD', 'ababil-player-pro' ),
				576  => __( 'SD', 'ababil-player-pro' ),
				480  => __( 'SD', 'ababil-player-pro' ),
			),
			'auto'                 => __( 'AUTO', 'ababil-player-pro' ),
			'next'                 => __( 'Next', 'ababil-player-pro' ),
			'upNext'               => __( 'Up Next', 'ababil-player-pro' ),
			'startOver'            => __( 'Start Over', 'ababil-player-pro' ),
		);
	}

	/**
	 * Set translated preset names here after text domain is loaded.
	 *
	 * @return void
	 */
	public function initPresetTranslations() {
		$this->preset_name_translations = array(
			'default' => __( 'Default', 'ababil-player-pro' ),
			'course'  => __( 'Course', 'ababil-player-pro' ),
			'simple'  => __( 'Simple', 'ababil-player-pro' ),
			'minimal' => __( 'Minimal', 'ababil-player-pro' ),
			'youtube' => __( 'YouTube Optimized', 'ababil-player-pro' ),
		);
	}
}

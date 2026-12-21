<?php
/**
 * Application configuration file.
 *
 * @package AbabilPlayerPro
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

return array(

	/*
	|--------------------------------------------------------------------------
	| Autoloaded Components
	|--------------------------------------------------------------------------
	|
	| The component classes listed here will be automatically loaded on the
	| request to your application.
	|
	*/
	'components'     => array(
		// Seeder.
		\AbabilPlayerPro\Seeds\Seeder::class,

		// Files.
		\AbabilPlayerPro\Files::class,
		\AbabilPlayerPro\Attachment::class,

		// Blocks.
		\AbabilPlayerPro\Blocks\SelfHostedBlock::class,
		\AbabilPlayerPro\Blocks\YouTubeBlock::class,
		\AbabilPlayerPro\Blocks\VimeoBlock::class,
		\AbabilPlayerPro\Blocks\ReusableVideoBlock::class,
		\AbabilPlayerPro\Blocks\ReusableEditBlock::class,
		\AbabilPlayerPro\Blocks\AudioBlock::class,
		\AbabilPlayerPro\Blocks\MediaHubBlock::class,
		\AbabilPlayerPro\Blocks\PopupBlock::class,
		\AbabilPlayerPro\Blocks\PopupTriggerBlock::class,
		\AbabilPlayerPro\Blocks\PopupMediaBlock::class,

		// Block services.
		\AbabilPlayerPro\Services\Blocks\YoutubeBlockService::class,
		\AbabilPlayerPro\Services\Blocks\VimeoBlockService::class,
		\AbabilPlayerPro\Services\Blocks\PopupTriggerService::class,

		// Integrations.
		\AbabilPlayerPro\Integrations\Kadence::class,
		\AbabilPlayerPro\Integrations\Divi\Divi::class,
		\AbabilPlayerPro\Integrations\Elementor\Elementor::class,
		\AbabilPlayerPro\Integrations\BeaverBuilder\BeaverBuilder::class,
		\AbabilPlayerPro\Integrations\LearnDash\LearnDash::class,
		\AbabilPlayerPro\Integrations\Tutor\Tutor::class,
		\AbabilPlayerPro\Integrations\Lifter\Lifter::class,

		// Services.
		\AbabilPlayerPro\Services\Migrations::class,
		\AbabilPlayerPro\Services\Translation::class,
		\AbabilPlayerPro\Services\Player::class,
		\AbabilPlayerPro\Services\Shortcodes::class,
		\AbabilPlayerPro\Services\Menu::class,
		\AbabilPlayerPro\Services\Scripts::class,
		\AbabilPlayerPro\Services\Blocks::class,
		\AbabilPlayerPro\Services\Settings::class,
		\AbabilPlayerPro\Services\Abilities\Module::class,

		// OAuth + MCP auth. Module always registers (installs the schema on the
		// enable transition); Bootstrap registers the gated endpoints only when
		// AI access is on.
		\AbabilPlayerPro\Services\OAuth\Module::class,
		\AbabilPlayerPro\Services\OAuth\Bootstrap::class,

		\AbabilPlayerPro\Services\VideoPostType::class,
		\AbabilPlayerPro\Services\ReusableVideos::class,
		\AbabilPlayerPro\Services\AdminNotices::class,
		\AbabilPlayerPro\Services\FeatureAnnounce::class,
		\AbabilPlayerPro\Services\Usage::class,
		\AbabilPlayerPro\Services\Compatibility::class,
		\AbabilPlayerPro\Services\AjaxActions::class,
		\AbabilPlayerPro\Services\PluginInstaller::class,
		\AbabilPlayerPro\Services\Onboarding::class,
		\AbabilPlayerPro\Services\Learn::class,

		// API.
		\AbabilPlayerPro\Services\API\RestPresetsController::class,
		\AbabilPlayerPro\Services\API\RestAudioPresetsController::class,
		\AbabilPlayerPro\Services\API\RestSettingsController::class,
		\AbabilPlayerPro\Services\API\RestVideosController::class,
		\AbabilPlayerPro\Services\API\RestMediaPostController::class,
		\AbabilPlayerPro\Services\API\RestMediaListController::class,
		\AbabilPlayerPro\Services\API\RestEmailSubmissionsController::class,
	),

	/*
	|--------------------------------------------------------------------------
	| Autoloaded Pro Components
	|--------------------------------------------------------------------------
	|
	| The component classes listed here will be automatically loaded
	| if another plugin adds to this filter
	|
	*/
	'pro_components' => apply_filters( 'ababil_player_pro_pro_components', array() ),
);

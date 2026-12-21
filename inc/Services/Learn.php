<?php
/**
 * Learn tab progress tracking service.
 *
 * @package AbabilPlayerPro
 * @subpackage Services
 */

namespace AbabilPlayerPro\Services;

defined( 'ABSPATH' ) || exit;

/**
 * Persists per-user progress on the Learn tab cards in user meta.
 */
class Learn {

	/**
	 * User meta key for storing learn progress.
	 *
	 * @var string
	 */
	const META_KEY = 'ababil_player_pro_learn_progress';

	/**
	 * Register hooks.
	 */
	public function register() {
		add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );
	}

	/**
	 * Register REST API routes.
	 */
	public function register_rest_routes() {
		register_rest_route(
			'ababil-player-pro/v1',
			'/get-learn-chapters',
			array(
				'methods'             => 'GET',
				'callback'            => array( $this, 'get_learn_chapters' ),
				'permission_callback' => function () {
					return current_user_can( 'publish_posts' );
				},
			)
		);

		register_rest_route(
			'ababil-player-pro/v1',
			'/update-learn-progress',
			array(
				'methods'             => 'POST',
				'callback'            => array( $this, 'save_learn_progress' ),
				'permission_callback' => function () {
					return current_user_can( 'publish_posts' );
				},
				'args'                => array(
					'chapterId' => array(
						'required'          => true,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					),
					'stepId'    => array(
						'required'          => true,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					),
					'completed' => array(
						'required' => true,
						'type'     => 'boolean',
					),
				),
			)
		);
	}

	/**
	 * Get chapters with user progress merged.
	 *
	 * Returns the chapters array directly (not wrapped),
	 * matching the shape consumed by src/admin/dashboard/pages/learn/.
	 *
	 * @return \WP_REST_Response
	 */
	public function get_learn_chapters() {
		$chapters = self::get_chapters_structure();
		$progress = get_user_meta( get_current_user_id(), self::META_KEY, true );

		if ( ! is_array( $progress ) ) {
			$progress = array();
		}

		// Merge progress into chapters.
		foreach ( $chapters as &$chapter ) {
			$chapter_id = $chapter['id'];
			foreach ( $chapter['steps'] as &$step ) {
				$step_id           = $step['id'];
				$step['completed'] = ! empty( $progress[ $chapter_id ][ $step_id ] );
			}
		}

		return new \WP_REST_Response( $chapters, 200 );
	}

	/**
	 * Save progress for a single step.
	 *
	 * @param \WP_REST_Request $request Request object.
	 * @return \WP_REST_Response
	 */
	public function save_learn_progress( $request ) {
		$chapter_id = $request->get_param( 'chapterId' );
		$step_id    = $request->get_param( 'stepId' );
		$completed  = (bool) $request->get_param( 'completed' );

		$user_id  = get_current_user_id();
		$progress = get_user_meta( $user_id, self::META_KEY, true );

		if ( ! is_array( $progress ) ) {
			$progress = array();
		}

		if ( ! isset( $progress[ $chapter_id ] ) ) {
			$progress[ $chapter_id ] = array();
		}

		$progress[ $chapter_id ][ $step_id ] = $completed;

		update_user_meta( $user_id, self::META_KEY, $progress );

		/**
		 * Fires after learn progress is saved for the current user.
		 *
		 * @param array $progress Full progress array for the user (all chapters/steps).
		 */
		do_action( 'ababil_player_pro_learn_progress_saved', $progress );

		return new \WP_REST_Response(
			array(
				'success' => true,
			),
			200
		);
	}

	/**
	 * Check if all steps in a chapter are completed for the given progress.
	 *
	 * @param array $chapter  Single chapter array from get_chapters_structure().
	 * @param array $progress Full progress array (chapter_id => step_id => bool).
	 * @return bool True if every step in the chapter is completed.
	 */
	public static function is_chapter_complete( $chapter, $progress ) {
		$chapter_id = isset( $chapter['id'] ) ? $chapter['id'] : '';
		if ( empty( $chapter_id ) || empty( $chapter['steps'] ) || ! is_array( $chapter['steps'] ) ) {
			return false;
		}

		foreach ( $chapter['steps'] as $step ) {
			$step_id = isset( $step['id'] ) ? $step['id'] : '';
			if ( empty( $step_id ) ) {
				continue;
			}
			if ( empty( $progress[ $chapter_id ][ $step_id ] ) ) {
				return false;
			}
		}

		return true;
	}

	/**
	 * Get the chapters and steps structure.
	 *
	 * Shape mirrors a standard Learn module so the admin dashboard
	 * components render uniformly across both plugins):
	 *  - chapter.id           string Kebab-case identifier.
	 *  - chapter.title        string Localized heading.
	 *  - chapter.description  string Localized subheading shown under the title.
	 *  - chapter.docsUrl      string Optional "Learn how" external link.
	 *  - chapter.isNew        bool   Optional; shows a "New" badge on the card.
	 *  - chapter.steps        array  Ordered list of step arrays.
	 *
	 *  - step.id           string Unique within the chapter.
	 *  - step.title        string Localized step title.
	 *  - step.description  string Localized body copy shown when expanded.
	 *  - step.docsUrl      string Optional "Read documentation" link.
	 *  - step.headerAction array  { label, url } — optional primary CTA.
	 *  - step.isPro        bool   Whether the step is a Pro upsell.
	 *  - step.screenshot   array  { url, alt } — optional screenshot image.
	 *  - step.prompts      array  Optional list of example prompt strings.
	 *
	 * Optional string fields default to empty; the frontend hides the
	 * corresponding affordance when empty. `completed` is injected by
	 * get_learn_chapters() from user meta and is not part of this static tree.
	 *
	 * @return array
	 */
	public static function get_chapters_structure() {
		$dashboard_base = 'admin.php?page=ababil-dashboard&post_type=ababil_video';

		return array(
			// Chapter 1 — Getting Started.
			array(
				'id'          => 'getting-started',
				'title'       => __( 'Getting Started', 'ababil-player-pro' ),
				'description' => __( 'Create your first video and learn the core Ababil Player Pro workflow.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'steps'       => array(
					array(
						'id'           => 'add-first-video',
						'title'        => __( 'Add a Ababil Player Pro video block', 'ababil-player-pro' ),
						'description'  => __( 'Create a Ababil Player Pro video block in the block editor and embed your first video — from YouTube, Vimeo, or a self-hosted file.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=add-first-video',
						'headerAction' => array(
							'label' => __( 'Create Video', 'ababil-player-pro' ),
							'url'   => admin_url( 'post-new.php?post_type=ababil_video' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add a Ababil Player Pro video block', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'choose-video-source',
						'title'        => __( 'Choose your video source', 'ababil-player-pro' ),
						'description'  => __( 'Learn the difference between YouTube, Vimeo, self-hosted, and Bunny.net — pick the right source for your use case.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=choose-video-source',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Choose your video source', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'manage-media-hub',
						'title'        => __( 'Manage your Media Hub', 'ababil-player-pro' ),
						'description'  => __( 'Browse, search, and organize all your videos in one central library. The Media Hub is your video command center.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=manage-media-hub',
						'headerAction' => array(
							'label' => __( 'Open Media Hub', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=MediaHub' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Manage your Media Hub', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'use-shortcodes',
						'title'        => __( 'Use shortcodes to embed anywhere', 'ababil-player-pro' ),
						'description'  => __( 'Copy a shortcode from the Media Hub to embed videos in widgets, classic editor, or any page builder that supports shortcodes.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=use-shortcodes',
						'headerAction' => array(
							'label' => __( 'View Media Hub', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=MediaHub' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Use shortcodes to embed anywhere', 'ababil-player-pro' ),
						),
					),
				),
			),
			// Chapter 2 — Player Customization.
			array(
				'id'          => 'player-customization',
				'title'       => __( 'Player Customization', 'ababil-player-pro' ),
				'description' => __( 'Fine-tune how your videos look, feel, and behave.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'steps'       => array(
					array(
						'id'           => 'customize-controls',
						'title'        => __( 'Customize player controls', 'ababil-player-pro' ),
						'description'  => __( 'Choose which controls are visible — play, progress, volume, speed, fullscreen, PiP, and more.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=customize-controls',
						'headerAction' => array(
							'label' => __( 'Edit Preset', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=presets' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Customize player controls', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'configure-playback',
						'title'        => __( 'Configure playback behavior', 'ababil-player-pro' ),
						'description'  => __( 'Set autoplay, muted start, save position, play-in-viewport, and preload options per preset.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=configure-playback',
						'headerAction' => array(
							'label' => __( 'Edit Preset', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=presets' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Configure playback behavior', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'add-captions',
						'title'        => __( 'Add captions & subtitles', 'ababil-player-pro' ),
						'description'  => __( 'Upload SRT/VTT caption files or enable auto-generated captions to make your videos accessible.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=add-captions',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add captions and subtitles', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'add-timestamps',
						'title'        => __( 'Add chapters to videos', 'ababil-player-pro' ),
						'description'  => __( 'Create clickable chapter markers so viewers can jump to specific sections inside a video.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=add-timestamps',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add chapters to videos', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'setup-audio',
						'title'        => __( 'Set up audio playback', 'ababil-player-pro' ),
						'description'  => __( 'Use the dedicated audio block for podcasts, music, or voice content — same preset system as video.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=setup-audio',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Set up audio playback', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'add-custom-css',
						'title'        => __( 'Add custom CSS to the player', 'ababil-player-pro' ),
						'description'  => __( 'Inject custom CSS for advanced visual tweaks beyond the built-in branding options.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=add-custom-css',
						'headerAction' => array(
							'label' => __( 'Edit Custom CSS', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=custom-css' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add custom CSS to the player', 'ababil-player-pro' ),
						),
					),
				),
			),
			// Chapter 3 — Branding & Presets.
			array(
				'id'          => 'branding-presets',
				'title'       => __( 'Branding & Presets', 'ababil-player-pro' ),
				'description' => __( 'Match the player to your brand and save reusable configurations.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'steps'       => array(
					array(
						'id'           => 'set-brand-color',
						'title'        => __( 'Set your brand color', 'ababil-player-pro' ),
						'description'  => __( 'Choose a color for the play button, progress bar, and interactive elements to match your site identity.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=set-brand-color',
						'headerAction' => array(
							'label' => __( 'Set Color', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=branding' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Set your brand color', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'create-preset',
						'title'        => __( 'Create a video preset', 'ababil-player-pro' ),
						'description'  => __( 'Save a reusable preset with your preferred controls, autoplay, and style settings — apply it across multiple videos in one click.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=create-preset',
						'headerAction' => array(
							'label' => __( 'Create Preset', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=presets' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Create a video preset', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'add-logo',
						'title'        => __( 'Add a logo watermark', 'ababil-player-pro' ),
						'description'  => __( 'Upload your logo to display as a clickable watermark on your videos — professional branding in one click.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=add-logo',
						'headerAction' => array(
							'label' => __( 'Upload Logo', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=branding' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add a logo watermark', 'ababil-player-pro' ),
						),
					),
				),
			),
			// Chapter 4 — Embedding & Page Builders.
			array(
				'id'          => 'embedding-page-builders',
				'title'       => __( 'Embedding & Page Builders', 'ababil-player-pro' ),
				'description' => __( 'Place videos anywhere on your site — Gutenberg, Elementor, Divi, Beaver Builder, or shortcodes.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'steps'       => array(
					array(
						'id'           => 'embed-gutenberg',
						'title'        => __( 'Add a video in Gutenberg', 'ababil-player-pro' ),
						'description'  => __( 'Open the block editor, add a Ababil Player Pro block, select your video source, and publish.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=embed-gutenberg',
						'headerAction' => array(
							'label' => __( 'Add to Page', 'ababil-player-pro' ),
							'url'   => admin_url( 'post-new.php' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add a video in Gutenberg', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'embed-elementor',
						'title'        => __( 'Add a video in Elementor', 'ababil-player-pro' ),
						'description'  => __( 'Use the Ababil Player Pro Elementor widget to embed videos in any Elementor layout or template.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=embed-elementor',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add a video in Elementor', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'embed-beaver-builder',
						'title'        => __( 'Add a video in Beaver Builder', 'ababil-player-pro' ),
						'description'  => __( 'Use the Ababil Player Pro module inside any Beaver Builder page or template.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=embed-beaver-builder',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Add a video in Beaver Builder', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'embed-classic-editor',
						'title'        => __( 'Use with the Classic Editor', 'ababil-player-pro' ),
						'description'  => __( 'Embed videos via shortcodes in the classic WordPress editor — paste the shortcode and publish.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=embed-classic-editor',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Use with the Classic Editor', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'create-popup',
						'title'        => __( 'Create a video popup', 'ababil-player-pro' ),
						'description'  => __( 'Launch videos in a lightbox popup triggered by a button, image, or link — grab attention without leaving the page.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=create-popup',
						'headerAction' => array(
							'label' => __( 'Try Popups', 'ababil-player-pro' ),
							'url'   => admin_url( 'post-new.php?post_type=page' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Create a video popup', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'create-playlist',
						'title'        => __( 'Create a playlist', 'ababil-player-pro' ),
						'description'  => __( 'Group related videos into a sequential playlist — perfect for course modules, series, or curated content collections.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=create-playlist',
						'headerAction' => array(
							'label' => __( 'Create Playlist', 'ababil-player-pro' ),
							'url'   => admin_url( 'post-new.php?post_type=page' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Create a playlist', 'ababil-player-pro' ),
						),
					),
				),
			),
			// Chapter 5 — Analytics & Engagement.
			array(
				'id'          => 'analytics-engagement',
				'title'       => __( 'Analytics & Engagement', 'ababil-player-pro' ),
				'description' => __( 'Track how your audience watches and turn viewers into leads.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'steps'       => array(
					array(
						'id'           => 'enable-analytics',
						'title'        => __( 'Enable analytics', 'ababil-player-pro' ),
						'description'  => __( 'Turn on view tracking to collect watch data — views, watch time, and engagement — for every video on your site.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=enable-analytics',
						'headerAction' => array(
							'label' => __( 'Enable Analytics', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=viewing-analytics' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Enable analytics', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'view-insights',
						'title'        => __( 'View video insights', 'ababil-player-pro' ),
						'description'  => __( 'See total views, average watch time, and engagement trends per video from the Analytics dashboard.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=view-insights',
						'headerAction' => array(
							'label' => __( 'View Analytics', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Analytics' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'View video insights', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'track-user-engagement',
						'title'        => __( 'Track per-user engagement', 'ababil-player-pro' ),
						'description'  => __( 'See exactly who watched what and for how long — powerful for course creators and membership sites.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=track-user-engagement',
						'headerAction' => array(
							'label' => __( 'View Analytics', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Analytics' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Track per-user engagement', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'setup-email-capture',
						'title'        => __( 'Set up email capture', 'ababil-player-pro' ),
						'description'  => __( 'Capture email addresses mid-video and sync subscribers with your email marketing tool automatically.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=setup-email-capture',
						'headerAction' => array(
							'label' => __( 'Configure Email', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=email-capture' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Set up email capture', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'connect-google-analytics',
						'title'        => __( 'Connect Google Analytics', 'ababil-player-pro' ),
						'description'  => __( 'Send video play events to your existing GA4 property for unified site-wide analytics tracking.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=connect-google-analytics',
						'headerAction' => array(
							'label' => __( 'Configure GA', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=google-analytics' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Connect Google Analytics', 'ababil-player-pro' ),
						),
					),
				),
			),
			// Chapter 6 — Integrations & Advanced.
			array(
				'id'          => 'integrations-advanced',
				'title'       => __( 'Integrations & Advanced', 'ababil-player-pro' ),
				'description' => __( 'Connect Ababil Player Pro with your LMS, CDN, CRM, and SEO tools.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'steps'       => array(
					array(
						'id'           => 'connect-bunny',
						'title'        => __( 'Connect Bunny.net for private hosting', 'ababil-player-pro' ),
						'description'  => __( 'Set up Bunny.net Stream for CDN-powered private video hosting with adaptive HLS streaming — fast, secure, global.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=connect-bunny',
						'headerAction' => array(
							'label' => __( 'Connect Bunny', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=bunny-net' ),
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Connect Bunny.net for private hosting', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'use-bunny-library',
						'title'        => __( 'Use the Bunny.net video library', 'ababil-player-pro' ),
						'description'  => __( 'Browse and embed videos directly from your Bunny.net library without leaving WordPress.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=use-bunny-library',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Use the Bunny.net video library', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'auto-captions-bunny',
						'title'        => __( 'Enable automatic captions', 'ababil-player-pro' ),
						'description'  => __( 'Let Bunny.net auto-transcribe your videos and generate caption files — hands-free accessibility.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=auto-captions-bunny',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Enable automatic captions', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'integrate-learndash',
						'title'        => __( 'Integrate with LearnDash', 'ababil-player-pro' ),
						'description'  => __( 'Track video progress as course completion — students must watch to advance to the next lesson.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=integrate-learndash',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Integrate with LearnDash', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'integrate-lifterlms',
						'title'        => __( 'Integrate with LifterLMS', 'ababil-player-pro' ),
						'description'  => __( 'Connect Ababil Player Pro with LifterLMS for video-based course progression and completion tracking.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=integrate-lifterlms',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Integrate with LifterLMS', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'integrate-tutorlms',
						'title'        => __( 'Integrate with TutorLMS', 'ababil-player-pro' ),
						'description'  => __( 'Use Ababil Player Pro as the video engine for TutorLMS courses — full progress tracking included.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=integrate-tutorlms',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Integrate with TutorLMS', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'connect-fluent-crm',
						'title'        => __( 'Connect Fluent CRM', 'ababil-player-pro' ),
						'description'  => __( 'Sync email captures and video engagement data with Fluent CRM for automated marketing workflows.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=connect-fluent-crm',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => true,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Connect Fluent CRM', 'ababil-player-pro' ),
						),
					),
					array(
						'id'           => 'optimize-video-seo',
						'title'        => __( 'Optimize video SEO with RankMath', 'ababil-player-pro' ),
						'description'  => __( 'Add structured video schema data to boost search visibility — works automatically with RankMath.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=optimize-video-seo',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => ABABIL_PLAYER_PRO_PLUGIN_URL . 'img/ababil-welcome.png',
							'alt' => __( 'Optimize video SEO with RankMath', 'ababil-player-pro' ),
						),
					),
				),
			),
			// Chapter 7 — AI Abilities.
			array(
				'id'          => 'ababil-player-pro-ai',
				'title'       => __( 'AI Abilities', 'ababil-player-pro' ),
				'description' => __( 'Let Claude, ChatGPT or Cursor manage your videos. Just ask, in plain English.', 'ababil-player-pro' ),
				'docsUrl'     => '',
				'isNew'       => true,
				'steps'       => array(
					array(
						'id'           => 'enable-ai-access',
						'title'        => __( 'Turn on AI access', 'ababil-player-pro' ),
						'description'  => __( 'Switch on AI access in the settings so assistants like Claude, ChatGPT and Cursor can securely connect to your site.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=enable-ai-access',
						'headerAction' => array(
							'label' => __( 'Open AI Settings', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=mcp' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => '',
							'alt' => '',
						),
					),
					array(
						'id'           => 'allow-changes',
						'title'        => __( 'Allow AI to make changes', 'ababil-player-pro' ),
						'description'  => __( 'By default AI is read-only — it can list, search and report on your videos and analytics, but cannot change anything. Turn on “Allow AI to make changes” to let it create, update and delete too. Enable this only when you trust the assistant, because it can then modify or permanently remove content on your site.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=allow-changes',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => '',
							'alt' => '',
						),
					),
					array(
						'id'           => 'what-you-can-ask',
						'title'        => __( 'What you can ask', 'ababil-player-pro' ),
						'description'  => __( 'Just talk to it in plain English. Here are some things you can say:', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=what-you-can-ask',
						'headerAction' => array(
							'label' => '',
							'url'   => '',
						),
						'prompts'      => array(
							__( 'Add this YouTube video and give me the shortcode', 'ababil-player-pro' ),
							__( 'Embed this Vimeo video on my site', 'ababil-player-pro' ),
							__( 'Upload my MP4 as a self-hosted player', 'ababil-player-pro' ),
							__( 'Which videos got the most views this month?', 'ababil-player-pro' ),
							__( 'Where do viewers drop off in this video?', 'ababil-player-pro' ),
							__( 'Who are my most active viewers?', 'ababil-player-pro' ),
							__( 'Show me all videos with ‘training’ in the title', 'ababil-player-pro' ),
							__( 'Rename this video and update its description', 'ababil-player-pro' ),
							__( 'Get the shortcode for this video', 'ababil-player-pro' ),
							__( 'Auto-generate chapters from the captions on this video', 'ababil-player-pro' ),
							__( 'Translate this video’s captions to Spanish', 'ababil-player-pro' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => '',
							'alt' => '',
						),
					),
					array(
						'id'           => 'search-library',
						'title'        => __( 'Search your library', 'ababil-player-pro' ),
						'description'  => __( 'Not sure what is possible? Open the AI settings — every ability is listed there with a search box, so you can see exactly what the assistant can do. And in chat, just ask it to find things and it searches your Media Hub and analytics for you.', 'ababil-player-pro' ),
						'docsUrl' => 'https://freelancer.ameerbaksh.in/kb/?article=search-library',
						'headerAction' => array(
							'label' => __( 'Open AI Settings', 'ababil-player-pro' ),
							'url'   => admin_url( $dashboard_base . '&tab=Settings&section=mcp' ),
						),
						'prompts'      => array(
							__( 'Show me all my videos about ‘onboarding’', 'ababil-player-pro' ),
							__( 'Find the video I embedded on my pricing page', 'ababil-player-pro' ),
						),
						'isPro'        => false,
						'screenshot'   => array(
							'url' => '',
							'alt' => '',
						),
					),
				),
			),
		);
	}
}

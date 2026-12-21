<?php

/**

 * Admin menu registration for the Ababil Player Pro dashboard.

 *

 * @package AbabilPlayerPro

 * @subpackage Services

 */



namespace AbabilPlayerPro\Services;



require_once __DIR__ . '/AboutPage.php';



use AbabilPlayerPro\Plugin;




/**

 * Registers the top-level "Ababil Player Pro" admin menu and submenu structure.

 */

class Menu {



	/**

	 * Whether enqueueing has run for the dashboard page.

	 *

	 * @var bool

	 */

	protected $enqueue;



	/**

	 * Register WordPress hooks for the menu service.

	 *

	 * @return void

	 */

	public function register() {

		add_action( 'admin_menu', array( $this, 'addMenu' ) );

	}



	/**

	 * Register the top-level menu and its submenu pages.

	 *

	 * @return void

	 */

	public function addMenu() {

		// Custom-slug menu for the Ababil dashboard submenu pattern.

		$dashboard_page = add_menu_page(

			__( 'Ababil Player Pro', 'ababil-player-pro' ),

			__( 'Ababil Player Pro', 'ababil-player-pro' ),

			'publish_posts',

			'ababil-dashboard',

			function () {

				ob_start();

				?>

			<div id="ababil-admin-dashboard">

				<div id="ababil-admin-dashboard-content"></div>

			</div>

				<?php wp_auth_check_html(); ?>

				<?php

				$page = ob_get_clean();

				echo $page; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Pre-rendered admin HTML from trusted markup above.

			},

			'data:image/svg+xml;base64,' . base64_encode( file_get_contents( ABABIL_PLAYER_PRO_PLUGIN_DIR . 'img/menu-icon.svg' ) ),

			58

		);



		// First submenu — same slug as parent, replaces "Ababil Player Pro" label with "Dashboard".

		add_submenu_page(

			'ababil-dashboard',

			__( 'Dashboard', 'ababil-player-pro' ),

			__( 'Dashboard', 'ababil-player-pro' ),

			'publish_posts',

			'ababil-dashboard'

		);



		// Remaining tabs — each uses admin.php?page=ababil-dashboard&tab=X as slug.

		// WordPress renders these as links to the dashboard page with the tab param.

		add_submenu_page(

			'ababil-dashboard',

			__( 'Media Hub', 'ababil-player-pro' ),

			__( 'Media Hub', 'ababil-player-pro' ),

			'publish_posts',

			'admin.php?page=ababil-dashboard&tab=MediaHub'

		);



		add_submenu_page(

			'ababil-dashboard',

			__( 'Analytics', 'ababil-player-pro' ),

			__( 'Analytics', 'ababil-player-pro' ),

			'publish_posts',

			'admin.php?page=ababil-dashboard&tab=Analytics'

		);



		add_submenu_page(

			'ababil-dashboard',

			__( 'Emails', 'ababil-player-pro' ),

			__( 'Emails', 'ababil-player-pro' ),

			'manage_options',

			'admin.php?page=ababil-dashboard&tab=Emails'

		);



		// Ababil Capture landing page, opened in a new tab. Appended directly

		// because add_submenu_page() mangles external URLs; same gate as the notice.

		$has_external_link = false;

		if ( self::showCapturePromo() ) {

			global $submenu;

			$submenu['ababil-dashboard'][] = array( // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Appending to the admin submenu global is the standard WordPress pattern.

				__( 'Ababil Capture', 'ababil-player-pro' ) . ' <span class="ababil-menu-badge">' . esc_html__( 'New', 'ababil-player-pro' ) . '</span><span class="screen-reader-text">' . esc_html__( '(opens in a new tab)', 'ababil-player-pro' ) . '</span>',

				'install_plugins',

				'https://ameerbaksh.in/ababil-capture/pricing/?utm_source=plugin&utm_medium=admin-menu&utm_campaign=capture-promo',

			);

			$has_external_link = true;

		}



		add_submenu_page(

			'ababil-dashboard',

			__( 'Settings', 'ababil-player-pro' ),

			__( 'Settings', 'ababil-player-pro' ),

			'publish_posts',

			'admin.php?page=ababil-dashboard&tab=Settings'

		);



		add_submenu_page(

			'ababil-dashboard',

			__( 'Learn', 'ababil-player-pro' ),

			__( 'Learn', 'ababil-player-pro' ),

			'publish_posts',

			'admin.php?page=ababil-dashboard&tab=Learn'

		);



		add_submenu_page(

			'ababil-dashboard',

			__( 'About', 'ababil-player-pro' ),

			__( 'About', 'ababil-player-pro' ),

			'publish_posts',

			'ababil-about',

			array( AboutPage::class, 'render' )

		);






		if ( $has_external_link ) {

			add_action( 'admin_footer', array( $this, 'externalLinksScript' ) );

		}



		add_action( 'admin_head', array( $this, 'submenuDividerStyles' ) );

		add_action( "admin_print_scripts-{$dashboard_page}", array( $this, 'dashboardAssets' ) );

	}



	/**

	 * Add visual dividers between submenu groups.

	 *

	 * Groups:

	 *   1. Dashboard (overview)

	 *   2. Media Hub, Analytics, Emails (features)

	 *   3. Ababil Capture (until installed), Settings, Learn (config & help)


	 *

	 * Rules match links by href, so optional items don't shift the groups.

	 */

	public function submenuDividerStyles() {

		$menu = '#toplevel_page_ababil-dashboard';

		$slug = 'admin.php?page=ababil-dashboard';

		?>

		<style>

			<?php echo esc_attr( $menu ); ?> li {

				clear: both;

			}

			<?php echo esc_attr( $menu ); ?> li:not(:last-child) a[href^="<?php echo esc_attr( $slug ); ?>"]:after {

				border-bottom: 1px solid hsla(0, 0%, 100%, .2);

				display: block;

				float: left;

				margin: 13px -15px 8px;

				content: "";

				width: calc(100% + 26px);

			}

			<?php echo esc_attr( $menu ); ?> li:not(:last-child) a[href^="<?php echo esc_attr( $slug ); ?>&tab=MediaHub"]:after,

			<?php echo esc_attr( $menu ); ?> li:not(:last-child) a[href^="<?php echo esc_attr( $slug ); ?>&tab=Analytics"]:after,

				<?php echo esc_attr( $menu ); ?> li:not(:last-child) a[href$="&tab=Settings"]:after {

				content: none;

			}

			<?php echo esc_attr( $menu ); ?> .wp-submenu .ababil-menu-badge {

				display: inline-block;

				position: relative;

				top: -5px;

				margin-left: 4px;

				padding: 0 4px;

				font-size: 8px;

				font-weight: 600;

				line-height: 12px;

				text-transform: uppercase;

				letter-spacing: .3px;

				color: #fff;

				background: #16a34a;

				border-radius: 6px;

			}

		</style>

		<?php

	}






	/**

	 * Open the external submenu links (All Features Included, Ababil Capture) in a new tab.

	 * Hooked to admin_footer (DOM must exist before the script runs).

	 * Standard admin-menu external link pattern: intercept the click and call window.open.

	 *

	 * @return void

	 */

	public function externalLinksScript() {

		?>

		<script>

			document.addEventListener( 'DOMContentLoaded', function() {

				document.querySelectorAll( '#toplevel_page_ababil-dashboard .wp-submenu a[href^="https://ameerbaksh.in/"]' ).forEach( function( link ) {

					link.addEventListener( 'click', function( e ) {

						e.preventDefault();

						window.open( link.href, '_blank', 'noopener' );

					} );

				} );

			} );

		</script>

		<?php

	}



	/**

	 * Whether to promote Ababil Capture: the user can install it and it isn't installed yet.

	 *

	 * @return bool

	 */

	public static function showCapturePromo() {
		// Ababil Capture promotions are intentionally disabled. This gate also
		// removes the submenu item, the dashboard banner and the popup slide.
		return false;

		// Called from the menu, the dashboard data and the popup; scan plugins once.
		static $show = null;

		if ( null !== $show ) {

			return $show;

		}



		if ( ! current_user_can( 'install_plugins' ) || defined( 'ABABIL_CAPTURE_VERSION' ) ) {

			$show = false;

			return $show;

		}



		if ( ! function_exists( 'get_plugins' ) ) {

			require_once ABSPATH . 'wp-admin/includes/plugin.php';

		}



		$show = ! isset( get_plugins()['ababil-capture/ababil-capture.php'] );

		return $show;

	}



	/**

	 * Get plugin status

	 *

	 * @param string $plugin_file Plugin file path.

	 * @return string Plugin status.

	 */

	public function getPluginStatus( $plugin_file ) {

		if ( ! function_exists( 'get_plugins' ) ) {

			require_once ABSPATH . 'wp-admin/includes/plugin.php';

		}



		$installed_plugins = get_plugins();



		if ( ! isset( $installed_plugins[ $plugin_file ] ) ) {

			return 'not-installed';

		}



		return is_plugin_active( $plugin_file ) ? 'active' : 'inactive';

	}



	/**

	 * Scripts needed on dashboard page

	 */

	public function dashboardAssets() {

		wp_enqueue_media();



		$assets = include trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_DIR ) . 'dist/dashboard.asset.php';

		wp_enqueue_script(

			'ababil/dashboard/admin',

			trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_URL ) . 'dist/dashboard.js',

			array_merge( array( 'hls.js', 'ababil-components', 'regenerator-runtime', 'updates' ), $assets['dependencies'] ),

			$assets['version'],

			true

		);



		// Dashboard style.

		wp_enqueue_style( 'ababil/dashboard/admin', trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_URL ) . 'dist/dashboard.css', array(), $assets['version'] );



		wp_enqueue_style( 'wp-components' );



		wp_set_script_translations( 'ababil/dashboard/admin', 'ababil-player-pro', ABABIL_PLAYER_PRO_PLUGIN_DIR . 'languages' );



		$current_user = wp_get_current_user();

		$onboarding_image = '';


		wp_localize_script(

			'ababil/dashboard/admin',

			'ababilPlayer',

			array(

				'root'                      => esc_url_raw( get_rest_url() ),

				'nonce'                     => wp_create_nonce( 'ababil_player_pro_admin' ),

				'ajaxurl'                   => admin_url( 'admin-ajax.php' ),

				'wpVersionString'           => 'wp/v2/',

				'ababilVersionString'       => 'ababil-player-pro/v1/',

				'version'                   => Plugin::version(),

				'proVersion'                => Plugin::proVersion(),

				'isPremium'                 => Plugin::isPro(),

				'is_pro_available'          => Plugin::isPro(),

				'isProPluginActive'         => true,

				'dashboardUrl'              => admin_url( 'admin.php?page=ababil-dashboard' ),

				'upgradeLink'               => 'https://ameerbaksh.in/pricing/',

				'upgrade_link'              => 'https://ameerbaksh.in/pricing/',

				'onboarding_image'          => $onboarding_image,

				'welcome_image'             => trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_URL ) . 'img/ababil-welcome.png',

				'upgrade_image'             => trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_URL ) . 'img/upgrade-illustration.png',

				'createMediaUrl'            => admin_url( 'post-new.php?post_type=ababil_video' ),

				'mediaHubUrl'               => admin_url( 'admin.php?page=ababil-dashboard&tab=MediaHub' ),

				'onboardingUrl'             => admin_url( 'admin.php?page=ababil-dashboard&post_type=ababil_video&tab=Onboarding' ),

				'currentUser'               => array(

					'display_name' => $current_user->display_name,

					'user_login'   => $current_user->user_login,

					'user_email'   => $current_user->user_email,

					'first_name'   => $current_user->user_firstname ? $current_user->user_firstname : $current_user->display_name,

					'last_name'    => $current_user->user_lastname ? $current_user->user_lastname : '',

				),

				'mcpAdapterStatus'          => $this->getPluginStatus( 'mcp-adapter/mcp-adapter.php' ),

				'mcpAdapterDownloadUrl'     => \AbabilPlayerPro\Services\PluginInstaller::MCP_ADAPTER_DOWNLOAD_URL,

				'abilitiesSupported'        => function_exists( 'wp_register_ability' ),

				'siteUrl'                   => site_url(),

				'onboarding_completed'      => get_option( 'ababil_player_pro_onboarding_completed', 'no' ) === 'yes',

				'onboarding_redirect'       => isset( $_GET['tab'] ) && 'Onboarding' === $_GET['tab'], // phpcs:ignore WordPress.Security.NonceVerification.Recommended

				'onboarding'                => array(

					'addonList' => array(
						array(
							'slug'        => 'ababil-members',
							'title'       => __( 'Install Ababil Members', 'ababil-player-pro' ),
							'logo'        => 'data:image/svg+xml,' . rawurlencode( '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#16a34a"/><text x="32" y="46" font-family="Arial,sans-serif" font-size="42" font-weight="bold" fill="#ffffff" text-anchor="middle">A</text></svg>' ),
							'description' => __( 'Make your WordPress website a Social community with registration, profiles, member directory, followers, messaging and activity feeds.', 'ababil-player-pro' ),
							'url'         => 'https://github.com/aamirpali/ababil-members#installation',
						),
					),

				),

				'canManageEmailSubmissions' => current_user_can( 'manage_options' ),

				'canManageOptions'          => current_user_can( 'manage_options' ),

				'showCapturePromo'          => self::showCapturePromo(),

				'i18n'                      => Translation::geti18n(),

				'api'                       => array(

					'analyticsViews'     => '/ababil-player-pro/v1/analytics/views',

					'analyticsWatchTime' => '/ababil-player-pro/v1/analytics/watch-time',

					'analyticsTopVideos' => '/ababil-player-pro/v1/analytics/top-videos',

					'analyticsTopUsers'  => '/ababil-player-pro/v1/analytics/top-users',

					'activatePlugin'     => '/ababil-player-pro/v1/activate-plugin',

				),

			)

		);

	}

}


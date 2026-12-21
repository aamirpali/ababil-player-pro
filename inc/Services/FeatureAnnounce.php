<?php
/**
 * Feature announcement modal shown once after a plugin update.
 *
 * @package AbabilPlayerPro\Services
 */

namespace AbabilPlayerPro\Services;

use AbabilPlayerPro\Support\Utility;

/**
 * Shows a one-time modal introducing the headline features of a release, one
 * slide each. Currently announces Ababil Capture.
 *
 * @phpstan-type AbabilSlide array{title: string, text: string, tag?: string, offer?: string, cta?: string, url?: string, external?: bool, feats: array<int, array{icon: string, label: string}>}
 */
class FeatureAnnounce {

	/**
	 * Bump this when announcing a different feature — a new id means everyone
	 * sees the modal again, even people who dismissed the previous one.
	 */
	const ANNOUNCEMENT_ID = 'capture_v1';

	/**
	 * The release that introduced the feature being announced. Sites already on
	 * this version or newer never installed without it, so they don't need telling.
	 */
	const ANNOUNCED_IN_VERSION = '4.6.7';

	/**
	 * Last plugin version this install has seen. Empty on a fresh install.
	 */
	const SEEN_VERSION_OPTION = 'ababil_player_pro_seen_version';

	/**
	 * Announcement id waiting to be shown, set when the version changes.
	 */
	const PENDING_OPTION = 'ababil_player_pro_pending_announcement';

	/**
	 * Announcement ids the current user has closed.
	 */
	const DISMISSED_META = 'ababil_player_pro_dismissed_announcements';

	/**
	 * Nonce action for the dismiss request.
	 */
	const NONCE_ACTION = 'ababil_dismiss_announcement';

	/**
	 * Resolved plugin version, cached for the request.
	 *
	 * @var string|null
	 */
	protected $version = null;

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_init', array( $this, 'trackVersion' ) );
		add_action( 'admin_footer', array( $this, 'render' ) );
		add_action( 'wp_ajax_ababil_dismiss_announcement', array( $this, 'dismiss' ) );
	}

	/**
	 * Queue the announcement when the running version changes.
	 *
	 * @return void
	 */
	public function trackVersion() {
		$seen = get_option( self::SEEN_VERSION_OPTION, '' );
		if ( $this->version() === $seen ) {
			return;
		}

		// No recorded version means either a brand new install or the first load
		// after updating into the release that added this class.
		// onboarding_completed tells the two apart — it is backfilled for
		// pre-4.2.0 installs, so an established site always has it set.
		// Bail before stamping: a site whose backfill missed it would otherwise be
		// marked as caught up and could never be told about the feature.
		if ( '' === $seen && 'yes' !== get_option( 'ababil_player_pro_onboarding_completed', 'no' ) ) {
			return;
		}

		update_option( self::SEEN_VERSION_OPTION, $this->version() );

		// Only announce to sites that were here before the feature shipped. Without
		// this floor, a site that installs 4.5 in 2027 and updates to 4.5.1 gets a
		// full-screen "New in Ababil Player Pro" for something that predates it.
		if ( '' !== $seen && version_compare( $seen, self::ANNOUNCED_IN_VERSION, '>=' ) ) {
			return;
		}

		update_option( self::PENDING_OPTION, self::ANNOUNCEMENT_ID );
	}

	/**
	 * Whether the modal should be printed for this request.
	 *
	 * @return bool
	 */
	protected function shouldShow() {
		// manage_options, not the menu's publish_posts: the settings REST route
		// rejects anyone lower, so an author following the CTA just lands on a
		// "Couldn't load settings" page.
		if ( ! current_user_can( 'manage_options' ) ) {
			return false;
		}

		// Only after an update queued it — see trackVersion().
		if ( self::ANNOUNCEMENT_ID !== get_option( self::PENDING_OPTION, '' ) ) {
			return false;
		}

		if ( ! $this->onAbabilScreen() ) {
			return false;
		}

		return ! in_array( self::ANNOUNCEMENT_ID, $this->dismissed(), true );
	}

	/**
	 * Whether we are on one of Ababil Player Pro's own admin screens.
	 *
	 * The announcement belongs inside the plugin — it should not follow someone
	 * around the rest of WordPress.
	 *
	 * @return bool
	 */
	protected function onAbabilScreen() {
		if ( ! function_exists( 'get_current_screen' ) ) {
			return false;
		}

		$screen = get_current_screen();
		if ( ! $screen ) {
			return false;
		}

		// Media Hub list and editor.
		if ( 'ababil_video' === $screen->post_type ) {
			return true;
		}

		// Exact screen ids only, so other ababil-* plugins never match.
		return Utility::isAbabilPlayerProPage();
	}

	/**
	 * The slides, in order. One per headline feature of the release.
	 *
	 * @return array<int, AbabilSlide>
	 */
	protected function slides() {
		$slides = array();

		// Same gate as the dashboard notice: only for people who can install it.
		if ( Menu::showCapturePromo() ) {
			$slides[] = array(
				'tag'      => __( 'Just launched', 'ababil-player-pro' ),
				'title'    => __( 'Ababil Capture is here', 'ababil-player-pro' ),
				'text'     => __( 'Let visitors record video, audio or their screen right on your site. No app to install.', 'ababil-player-pro' ),
				'feats'    => array(
					array(
						'icon'  => 'camera',
						'label' => __( 'Camera, screen and voice in one recorder', 'ababil-player-pro' ),
					),
					array(
						'icon'  => 'link',
						'label' => __( 'Works with WooCommerce, Elementor, Divi and Beaver Builder', 'ababil-player-pro' ),
					),
					array(
						'icon'  => 'check',
						'label' => __( 'Approve recordings before they go live', 'ababil-player-pro' ),
					),
				),
				'offer'    => __( 'Exciting launch offers are live. Grab special launch pricing for a limited time.', 'ababil-player-pro' ),
				'cta'      => __( 'Get Ababil Capture', 'ababil-player-pro' ),
				'url'      => 'https://ameerbaksh.in/ababil-capture/pricing/?utm_source=plugin&utm_medium=announcement&utm_campaign=capture-promo',
				'external' => true,
			);
		}

		return $slides;
	}

	/**
	 * Print the modal.
	 *
	 * @return void
	 */
	public function render() {
		if ( ! $this->shouldShow() ) {
			return;
		}

		$slides = $this->slides();
		$total  = count( $slides );

		// Nothing to announce. For someone who can install plugins that means
		// Capture is installed site-wide, so stop checking on every screen.
		if ( 0 === $total ) {
			if ( current_user_can( 'install_plugins' ) ) {
				delete_option( self::PENDING_OPTION );
			}
			return;
		}

		?>
		<div class="ababil-announce" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'New in Ababil Player Pro', 'ababil-player-pro' ); ?>">
			<div class="ababil-announce__box" tabindex="-1">
				<button type="button" class="ababil-announce__x" aria-label="<?php esc_attr_e( 'Close', 'ababil-player-pro' ); ?>">
					<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" focusable="false"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
				</button>

				<?php // Swapping which child is hidden is a content change, so let it speak. ?>
				<div class="ababil-announce__slides" aria-live="polite">
					<?php foreach ( $slides as $index => $slide ) : ?>
						<?php $this->slide( $slide, $index + 1, $total ); ?>
					<?php endforeach; ?>
				</div>

				<?php if ( $total > 1 ) : ?>
				<div class="ababil-announce__nav">
					<button type="button" class="ababil-announce__nav-btn" data-ababil-go="-1" aria-label="<?php esc_attr_e( 'Previous', 'ababil-player-pro' ); ?>">
						<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" focusable="false"><path d="M12 4.5L6.5 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
					</button>
					<p class="ababil-announce__nav-count" aria-hidden="true">
						<span>1</span> / <?php echo esc_html( (string) $total ); ?>
					</p>
					<button type="button" class="ababil-announce__nav-btn" data-ababil-go="1" aria-label="<?php esc_attr_e( 'Next', 'ababil-player-pro' ); ?>">
						<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" focusable="false"><path d="M8 4.5L13.5 10 8 15.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
					</button>
				</div>
				<?php endif; ?>
			</div>
		</div>
		<?php

		$this->styles();
		$this->script();
	}

	/**
	 * Print one slide. Everything but the illustration is shared markup.
	 *
	 * @param AbabilSlide $slide Slide content.
	 * @param int         $index 1-based position.
	 * @param int         $total Slide count.
	 * @return void
	 */
	protected function slide( $slide, $index, $total ) {
		$position = sprintf(
			/* translators: 1: current slide number, 2: total number of slides. */
			__( '%1$d of %2$d', 'ababil-player-pro' ),
			$index,
			$total
		);

		?>
		<section class="ababil-announce__slide" role="group" aria-roledescription="<?php esc_attr_e( 'slide', 'ababil-player-pro' ); ?>" aria-label="<?php echo esc_attr( $position ); ?>" <?php echo 1 === $index ? '' : 'hidden'; ?>>
			<?php $this->art(); ?>

			<div class="ababil-announce__body">
				<p class="ababil-announce__tag">
					<?php if ( ! empty( $slide['tag'] ) ) : ?>
						<span class="ababil-announce__tag-new"><?php echo esc_html( $slide['tag'] ); ?></span>
					<?php else : ?>
						<span class="ababil-announce__tag-new">
							<?php esc_html_e( 'New in Ababil Player Pro', 'ababil-player-pro' ); ?>
						</span>
						<span class="ababil-announce__tag-ver"><?php echo esc_html( $this->shortVersion() ); ?></span>
					<?php endif; ?>
				</p>

				<h2 class="ababil-announce__title"><?php echo esc_html( $slide['title'] ); ?></h2>

				<p class="ababil-announce__text"><?php echo esc_html( $slide['text'] ); ?></p>

				<ul class="ababil-announce__feats">
					<?php foreach ( $slide['feats'] as $feat ) : ?>
						<li>
							<?php $this->icon( $feat['icon'] ); ?>
							<span><?php echo esc_html( $feat['label'] ); ?></span>
						</li>
					<?php endforeach; ?>
				</ul>

				<?php if ( ! empty( $slide['offer'] ) ) : ?>
					<p class="ababil-announce__offer">
						<?php $this->icon( 'tag' ); ?>
						<span><?php echo esc_html( $slide['offer'] ); ?></span>
					</p>
				<?php endif; ?>

				<div class="ababil-announce__actions">
					<?php if ( ! empty( $slide['cta'] ) && ! empty( $slide['url'] ) ) : ?>
						<a class="ababil-announce__cta" href="<?php echo esc_url( $slide['url'] ); ?>"<?php echo empty( $slide['external'] ) ? '' : ' target="_blank" rel="noopener noreferrer"'; ?>>
							<?php echo esc_html( $slide['cta'] ); ?>
							<?php if ( ! empty( $slide['external'] ) ) : ?>
								<span class="screen-reader-text"><?php esc_html_e( '(opens in a new tab)', 'ababil-player-pro' ); ?></span>
							<?php endif; ?>
							<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" focusable="false"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
						</a>
					<?php endif; ?>
					<button type="button" class="ababil-announce__close">
						<?php esc_html_e( 'Not now', 'ababil-player-pro' ); ?>
					</button>
				</div>
			</div>
		</section>
		<?php
	}

	/**
	 * Small line icon for a feature row.
	 *
	 * @param string $name Icon key.
	 * @return void
	 */
	protected function icon( $name ) {
		$paths = array(
			'camera' => '<rect x="2.5" y="6" width="11" height="8" rx="1.5"/><path d="M13.5 9l4-2.2v6.4l-4-2.2"/>',
			'link'   => '<path d="M8.5 11.5l3-3M7 9.5l-1.5 1.5a2.5 2.5 0 003.5 3.5l1.5-1.5M13 10.5l1.5-1.5A2.5 2.5 0 0011 5.5L9.5 7"/>',
			'tag'    => '<path d="M3.5 10.2V4.5a1 1 0 011-1h5.7l6.3 6.3-6.7 6.7z"/><circle cx="7" cy="7" r="1"/>',
			'check'  => '<circle cx="10" cy="10" r="6.5"/><path d="M7.4 10.2l1.8 1.8 3.4-3.6"/>',
		);

		if ( empty( $paths[ $name ] ) ) {
			return;
		}

		printf(
			'<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%s</svg>',
			$paths[ $name ] // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup from the map above.
		);
	}

	/**
	 * Store the dismissal against the current user.
	 *
	 * @return void
	 */
	public function dismiss() {
		$nonce = isset( $_REQUEST['_wpnonce'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['_wpnonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, self::NONCE_ACTION ) ) {
			wp_send_json_error();
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error();
		}

		$dismissed = $this->dismissed();
		if ( ! in_array( self::ANNOUNCEMENT_ID, $dismissed, true ) ) {
			$dismissed[] = self::ANNOUNCEMENT_ID;
			update_user_meta( get_current_user_id(), self::DISMISSED_META, $dismissed );
		}

		wp_send_json_success();
	}

	/**
	 * Announcement ids this user has already closed.
	 *
	 * @return string[]
	 */
	protected function dismissed() {
		$dismissed = get_user_meta( get_current_user_id(), self::DISMISSED_META, true );
		return is_array( $dismissed ) ? $dismissed : array();
	}

	/**
	 * Full plugin version. There is no version constant in the free plugin, so
	 * fall back to the plugin header the same way the OAuth endpoints do.
	 *
	 * @return string
	 */
	protected function version() {
		if ( null !== $this->version ) {
			return $this->version;
		}

		if ( defined( 'ABABIL_PLAYER_PRO_VERSION' ) ) {
			$this->version = (string) constant( 'ABABIL_PLAYER_PRO_VERSION' );
			return $this->version;
		}

		if ( ! function_exists( 'get_plugin_data' ) ) {
			require_once ABSPATH . 'wp-admin/includes/plugin.php';
		}

		$data          = get_plugin_data( ABABIL_PLAYER_PRO_PLUGIN_FILE, false, false );
		$this->version = empty( $data['Version'] ) ? '' : (string) $data['Version'];

		return $this->version;
	}

	/**
	 * Version without the patch part, for display — 4.3.2 becomes 4.3.
	 *
	 * @return string
	 */
	protected function shortVersion() {
		$parts = explode( '.', $this->version() );
		return implode( '.', array_slice( $parts, 0, 2 ) );
	}

	/**
	 * Illustration: the Ababil Capture launch cover from ameerbaksh.in,
	 * bundled so the admin never loads a remote image. Decorative: the
	 * heading below says the same thing.
	 *
	 * @return void
	 */
	protected function art() {
		?>
		<div class="ababil-announce__art">
			<img src="<?php echo esc_url( trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_URL ) . 'img/ababil-capture-cover.jpg' ); ?>" width="960" height="540" alt="">
		</div>
		<?php
	}

	/**
	 * Modal styles. Printed inline because this only renders once per user.
	 *
	 * @return void
	 */
	protected function styles() {
		?>
		<style>
			.ababil-announce {
				--ababil-ink: #101223;
				--ababil-muted: #656D88;
				--ababil-line: rgba( 16, 18, 35, .07 );
				--ababil-blue: #16a34a;
				--ababil-violet: #16a34a;
				--ababil-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;

				position: fixed;
				font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
				inset: 0;
				z-index: 160000;
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 24px;
				/* Scroll the overlay, never the card — a scrollbar inside the panel
				looks like a mistake. */
				overflow-y: auto;
				background: rgba( 16, 18, 35, .46 );
				animation: ababil-announce-veil .22s ease both;
			}

			.ababil-announce__box {
				position: relative;
				overflow: hidden;
				width: 100%;
				max-width: 480px;
				/* Centres while allowing the overlay to scroll instead of clipping. */
				margin: auto;
				border-radius: 20px;
				background: #fff;
				/* Layered rather than one big blur — reads lifted, not stamped on. */
				box-shadow:
					0 1px 2px rgba( 16, 18, 35, .05 ),
					0 12px 24px -10px rgba( 16, 18, 35, .14 ),
					0 44px 72px -32px rgba( 16, 18, 35, .34 );
				animation: ababil-announce-rise .34s cubic-bezier( .2, .8, .2, 1 ) both;
			}

			/* Holds focus for aria-modal without drawing a ring — it's a container,
			not something you interact with. */
			.ababil-announce__box:focus {
				outline: none;
			}

			/* The only brand wash: a 2px edge, flush to the top. */
			.ababil-announce__box::before {
				content: "";
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				height: 2px;
				background: linear-gradient( 90deg, var( --ababil-violet ), #5B37F0 52%, var( --ababil-blue ) );
			}

			/* Spelled out because some admin resets give section a display value,
			and a "hidden" slide that still renders would break the whole modal. */
			.ababil-announce__slide[hidden] {
				display: none;
			}

			.ababil-announce__slide {
				animation: ababil-announce-done .24s ease both;
			}

			/* The launch cover, edge to edge, so it reads as the hero of the card. */
			.ababil-announce__art {
				line-height: 0;
				background: #0D0F1E;
			}

			.ababil-announce__art img {
				display: block;
				width: 100%;
				height: auto;
			}

			.ababil-announce__body {
				padding: 24px 28px 20px;
			}

			.ababil-announce__tag {
				display: flex;
				align-items: center;
				gap: 8px;
				margin: 0 0 10px;
				font-size: 12px;
				color: var( --ababil-muted );
			}

			.ababil-announce__tag-new {
				padding: 3px 10px;
				border-radius: 999px;
				background: rgba( 22, 163, 74, .09 );
				color: var( --ababil-blue );
				font-weight: 600;
			}

			.ababil-announce__title {
				margin: 0 0 8px;
				font-size: 26px;
				font-weight: 700;
				line-height: 1.15;
				letter-spacing: -.022em;
				color: var( --ababil-ink );
			}

			.ababil-announce__text {
				margin: 0 0 20px;
				font-size: 14px;
				line-height: 1.5;
				color: var( --ababil-muted );
			}

			.ababil-announce__feats {
				display: flex;
				flex-direction: column;
				gap: 12px;
				margin: 0 0 20px;
				padding: 0;
				list-style: none;
			}

			.ababil-announce__feats li {
				display: flex;
				align-items: center;
				gap: 12px;
				margin: 0;
				font-size: 13.5px;
				line-height: 1.4;
				color: var( --ababil-ink );
			}

			/* Icon tiles: a tinted square, so the list scans at a glance. */
			.ababil-announce__feats svg {
				flex: none;
				box-sizing: content-box;
				padding: 6px;
				border-radius: 8px;
				background: rgba( 22, 163, 74, .08 );
				color: var( --ababil-blue );
			}

			/* The launch offer, set apart so it reads as the reason to act now. */
			.ababil-announce__offer {
				display: flex;
				align-items: center;
				gap: 10px;
				margin: 0 0 20px;
				padding: 12px 14px;
				border-radius: 12px;
				background: linear-gradient( 90deg, rgba( 22, 163, 74, .08 ), rgba( 22, 163, 74, .08 ) );
				font-size: 13px;
				font-weight: 600;
				line-height: 1.4;
				color: #4A2BD6;
			}

			.ababil-announce__offer svg {
				flex: none;
			}

			/* One primary action, full width; the way out sits quietly below it. */
			.ababil-announce__actions {
				display: flex;
				flex-direction: column;
				align-items: stretch;
				gap: 4px;
			}

			.ababil-announce__close {
				min-height: 44px;
				padding: 0 12px;
				border: 0;
				border-radius: 999px;
				background: none;
				color: var( --ababil-muted );
				font-size: 13.5px;
				line-height: 1;
				cursor: pointer;
				transition: color .2s ease;
			}

			.ababil-announce__close:hover {
				color: var( --ababil-ink );
			}

			.ababil-announce__cta {
				display: inline-flex;
				align-items: center;
				justify-content: center;
				gap: 8px;
				min-height: 44px;
				padding: 0 24px;
				border: 0;
				border-radius: 999px;
				background: var( --ababil-blue );
				color: #fff;
				font-size: 14px;
				font-weight: 600;
				line-height: 1;
				text-decoration: none;
				box-shadow: 0 8px 20px -10px rgba( 22, 163, 74, .8 );
				transition: background-color .2s ease, box-shadow .2s ease, transform .2s ease;
			}

			.ababil-announce__cta:hover,
			.ababil-announce__cta:focus {
				background: #2246C9;
				color: #fff;
				box-shadow: 0 0 0 4px rgba( 22, 163, 74, .16 );
			}

			/* The arrow leans forward on hover, the only movement in the card. */
			.ababil-announce__cta:hover svg {
				transform: translateX( 2px );
				transition: transform .2s ease;
			}

			/* Slide paging, under a hairline so it reads as chrome, not content. */
			.ababil-announce__nav {
				display: flex;
				align-items: center;
				justify-content: center;
				gap: 14px;
				padding: 11px 26px 15px;
				border-top: 1px solid var( --ababil-line );
			}

			.ababil-announce__nav-btn {
				display: flex;
				align-items: center;
				justify-content: center;
				width: 28px;
				height: 28px;
				padding: 0;
				border: 1px solid var( --ababil-line );
				border-radius: 50%;
				background: #fff;
				color: var( --ababil-muted );
				cursor: pointer;
				transition: color .16s ease, border-color .16s ease;
			}

			.ababil-announce__nav-btn:hover {
				border-color: rgba( 16, 18, 35, .18 );
				color: var( --ababil-ink );
			}

			.ababil-announce__nav-count {
				margin: 0;
				font-family: var( --ababil-mono );
				font-size: 11px;
				color: var( --ababil-muted );
			}

			.ababil-announce__nav-count span {
				color: var( --ababil-ink );
			}

			/* Corner close, over the artwork. */
			.ababil-announce__x {
				position: absolute;
				top: 12px;
				right: 12px;
				z-index: 2;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 32px;
				height: 32px;
				padding: 0;
				border: 0;
				border-radius: 50%;
				background: rgba( 16, 18, 35, .6 );
				backdrop-filter: blur( 8px );
				color: #fff;
				cursor: pointer;
				transition: background-color .16s ease, color .16s ease;
			}

			.ababil-announce__x:hover {
				background: #E4E6EB;
				color: var( --ababil-ink );
			}

			.ababil-announce__x:focus-visible,
			.ababil-announce__cta:focus-visible,
			.ababil-announce__close:focus-visible,
			.ababil-announce__nav-btn:focus-visible {
				outline: 2px solid var( --ababil-blue );
				outline-offset: 3px;
			}

			@keyframes ababil-announce-veil {
				from { opacity: 0; }
			}

			@keyframes ababil-announce-rise {
				from { opacity: 0; transform: translateY( 14px ) scale( .98 ); }
			}

			@keyframes ababil-announce-done {
				from { opacity: 0; }
			}

			@media ( max-width: 600px ) {
				.ababil-announce__body { padding: 20px 20px 16px; }
				.ababil-announce__title { font-size: 21px; }
				.ababil-announce__nav { padding: 10px 18px 14px; }
			}

			@media ( prefers-reduced-motion: reduce ) {
				.ababil-announce,
				.ababil-announce__box,
				.ababil-announce__slide {
					animation: none;
				}
			}
		</style>
		<?php
	}

	/**
	 * Paging, focus containment and close behaviour.
	 *
	 * @return void
	 */
	protected function script() {
		$args = array(
			'action'   => 'ababil_dismiss_announcement',
			'_wpnonce' => wp_create_nonce( self::NONCE_ACTION ),
		);

		$js = sprintf(
			'( function() {
				var modal = document.querySelector( ".ababil-announce" );
				if ( ! modal ) {
					return;
				}

				var box = modal.querySelector( ".ababil-announce__box" );
				var slides = modal.querySelectorAll( ".ababil-announce__slide" );
				var count = modal.querySelector( ".ababil-announce__nav-count span" );
				var at = 0;

				function each( selector, callback ) {
					Array.prototype.forEach.call( modal.querySelectorAll( selector ), callback );
				}

				function dismiss() {
					return window.fetch( %1$s, {
						method: "POST",
						credentials: "same-origin",
						body: new URLSearchParams( %2$s )
					} );
				}

				function teardown() {
					// The modal renders on the block-editor screen, where Escape is
					// constant — a listener left bound after dismissal would fire an
					// admin-ajax POST on every later press.
					document.removeEventListener( "keydown", onKeydown );
					modal.remove();
				}

				function close() {
					teardown();
					// A failed request only means the modal shows again.
					dismiss();
				}

				// Wraps, so both slides are reachable from either arrow.
				function go( next ) {
					at = ( next + slides.length ) %% slides.length;
					for ( var i = 0; i < slides.length; i++ ) {
						slides[ i ].hidden = i !== at;
					}
					count.textContent = at + 1;

					// Paging can hide whatever had focus, which drops activeElement
					// to <body> and puts it outside the trap. Only re-home when that
					// actually happened, so clicking an arrow keeps focus on it.
					var here = document.activeElement;
					if ( ! modal.contains( here ) || ( here.closest && here.closest( "[hidden]" ) ) ) {
						box.focus();
					}
				}

				// Recomputed per keypress: the hidden slide keeps its buttons in the
				// DOM and they must stay out of the tab order.
				function tabbable() {
					return Array.prototype.filter.call(
						modal.querySelectorAll( "a[href], button" ),
						function( el ) {
							return ! el.closest( "[hidden]" );
						}
					);
				}

				function onKeydown( event ) {
					if ( "Escape" === event.key ) {
						close();
						return;
					}

					if ( "Tab" !== event.key ) {
						return;
					}

					var items = tabbable();
					if ( ! items.length ) {
						return;
					}

					var first = items[ 0 ];
					var last = items[ items.length - 1 ];
					var here = document.activeElement;

					// Safari and Firefox do not focus a button on mouse click, so
					// activeElement is often <body> by now. Treat anything outside
					// the dialog as the wrap case, rather than letting the browser
					// tab away to the admin bar behind an aria-modal dialog.
					var inside = modal.contains( here ) && ! ( here.closest && here.closest( "[hidden]" ) );

					if ( ! inside ) {
						event.preventDefault();
						( event.shiftKey ? last : first ).focus();
					} else if ( event.shiftKey && ( here === first || here === box ) ) {
						event.preventDefault();
						last.focus();
					} else if ( ! event.shiftKey && here === last ) {
						event.preventDefault();
						first.focus();
					}
				}

				// aria-modal is a promise that focus is in here, so move it — onto
				// the card itself, not the CTA, so nothing renders with a ring
				// around it before the user has touched anything.
				box.focus();

				// Wait for the dismiss to land before leaving, otherwise the next
				// page renders the modal again before the request commits.
				each( ".ababil-announce__cta", function( cta ) {
					cta.addEventListener( "click", function( event ) {
						event.preventDefault();
						var href = this.href;
						// External offer: open it in its own tab and stay here.
						if ( "_blank" === this.target ) {
							window.open( href, "_blank", "noopener" );
							close();
							return;
						}
						teardown();
						dismiss().catch( function() {} ).then( function() {
							window.location.assign( href );
						} );
					} );
				} );

				// Closing on either slide dismisses the whole announcement.
				each( ".ababil-announce__close, .ababil-announce__x", function( button ) {
					button.addEventListener( "click", close );
				} );

				each( "[data-ababil-go]", function( button ) {
					button.addEventListener( "click", function() {
						go( at + Number( this.getAttribute( "data-ababil-go" ) ) );
					} );
				} );

				modal.addEventListener( "click", function( event ) {
					if ( event.target === modal ) {
						close();
					}
				} );
				document.addEventListener( "keydown", onKeydown );
			} )();',
			wp_json_encode( admin_url( 'admin-ajax.php' ) ),
			wp_json_encode( $args )
		);

		wp_print_inline_script_tag( $js );
	}
}

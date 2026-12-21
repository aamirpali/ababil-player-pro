<?php

/**
 * "About" admin screen for Ababil Player Pro.
 *
 * Shows the project story, the author's GitHub page and donation options
 * (PayPal hosted button + UPI QR for Indian supporters).
 *
 * @package AbabilPlayerPro
 * @subpackage Services
 */

namespace AbabilPlayerPro\Services;

defined( 'ABSPATH' ) || exit;

/**
 * Renders the About page under the Ababil Player Pro admin menu.
 */
class AboutPage {

	/**
	 * Render the About screen.
	 *
	 * @return void
	 */
	public static function render() {
		$plugin_url = trailingslashit( ABABIL_PLAYER_PRO_PLUGIN_URL );
		$version    = defined( 'ABABIL_PLAYER_PRO_VERSION' ) ? ABABIL_PLAYER_PRO_VERSION : '';

		$paypal_client_id = apply_filters(
			'ababil_player_pro_paypal_client_id',
			'BAAKQHzvFrRSJJDMJmRs6Re8Iz5MRmjOjKxgGl0q37fCM5xYI1FZO_RTxWPjhxb__0ShdCE60aRKhUie2Y'
		);

		$hosted_button_id = apply_filters(
			'ababil_player_pro_paypal_hosted_button_id',
			defined( 'ABABIL_PAYPAL_HOSTED_BUTTON_ID' ) ? ABABIL_PAYPAL_HOSTED_BUTTON_ID : ''
		);

		$github_url = 'https://github.com/aamirpali';
		$upi_id     = 'aamir.pali@okicici';
		?>
		<div class="wrap abp-about-wrap">
			<div class="abp-about">

				<header class="abp-about__hero">
					<div class="abp-about__brand">
						<img class="abp-about__icon" src="<?php echo esc_url( $plugin_url . 'img/ababil-player-pro-icon-color.png' ); ?>" alt="" width="64" height="64" />
						<div>
							<h1><?php esc_html_e( 'Ababil Player Pro', 'ababil-player-pro' ); ?></h1>
							<p class="abp-about__tagline"><?php esc_html_e( 'A free WordPress video player.', 'ababil-player-pro' ); ?></p>
						</div>
						<?php if ( $version ) : ?>
							<span class="abp-about__version">v<?php echo esc_html( $version ); ?></span>
						<?php endif; ?>
					</div>
					<p class="abp-about__lead">
						<?php esc_html_e( 'Ababil Player Pro was rebuilt from an open-source WordPress video player and is now a completely free player for WordPress. No license key, no upsell wall, no monthly fee.', 'ababil-player-pro' ); ?>
					</p>
					<p class="abp-about__lead abp-about__lead--muted">
						<?php esc_html_e( 'The upstream player is open source under the GPL, and Ababil Player Pro keeps that freedom: you can use it, study it, change it and share it.', 'ababil-player-pro' ); ?>
					</p>
				</header>

				<section class="abp-about__grid">
					<article class="abp-card">
						<span class="abp-card__eyebrow"><?php esc_html_e( 'Built by', 'ababil-player-pro' ); ?></span>
						<h2>Ameer Baksh</h2>
						<p><?php esc_html_e( 'Full-stack developer building free tools for the WordPress community.', 'ababil-player-pro' ); ?></p>
						<a class="abp-btn abp-btn--dark" href="<?php echo esc_url( $github_url ); ?>" target="_blank" rel="noopener noreferrer">
							<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-2.13c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>
							<?php esc_html_e( 'github.com/aamirpali', 'ababil-player-pro' ); ?>
						</a>
					</article>

					<article class="abp-card">
						<span class="abp-card__eyebrow"><?php esc_html_e( 'Support the project', 'ababil-player-pro' ); ?></span>
						<h2><?php esc_html_e( 'Make a donation', 'ababil-player-pro' ); ?></h2>
						<p><?php esc_html_e( 'Ababil Player Pro is free forever. If it saves you money, you can buy me a coffee.', 'ababil-player-pro' ); ?></p>

						<div class="abp-paypal">
							<script src="https://www.paypal.com/sdk/js?client-id=<?php echo esc_attr( $paypal_client_id ); ?>&components=hosted-buttons,buttons&disable-funding=venmo&currency=USD"></script>
							<?php if ( $hosted_button_id ) : ?>
								<div id="abp-paypal-container"></div>
								<script>
									if ( window.paypal && window.paypal.HostedButtons ) {
										window.paypal.HostedButtons( { hostedButtonId: <?php echo wp_json_encode( $hosted_button_id ); ?> } ).render( '#abp-paypal-container' );
									}
								</script>
							<?php else : ?>
								<div class="abp-amounts" role="group" aria-label="<?php esc_attr_e( 'Donation amount', 'ababil-player-pro' ); ?>">
									<button type="button" class="abp-amount is-active" data-amount="5">$5</button>
									<button type="button" class="abp-amount" data-amount="10">$10</button>
									<button type="button" class="abp-amount" data-amount="25">$25</button>
								</div>
								<div id="abp-paypal-container"></div>
								<script>
									( function () {
										var amount = '5';
										document.querySelectorAll( '.abp-amount' ).forEach( function ( chip ) {
											chip.addEventListener( 'click', function () {
												amount = chip.getAttribute( 'data-amount' );
												document.querySelectorAll( '.abp-amount' ).forEach( function ( c ) { c.classList.toggle( 'is-active', c === chip ); } );
											} );
										} );
										if ( ! window.paypal || ! window.paypal.Buttons ) { return; }
										window.paypal.Buttons( {
											style: { label: 'donate', shape: 'pill', color: 'gold', layout: 'vertical' },
											createOrder: function ( data, actions ) {
												return actions.order.create( {
													purchase_units: [ {
														amount: { value: amount, currency_code: 'USD' },
														description: 'Donation to Ababil Player Pro'
													} ]
												} );
											}
										} ).render( '#abp-paypal-container' );
									} )();
								</script>
							<?php endif; ?>
						</div>
					</article>

					<article class="abp-card abp-card--wide">
						<span class="abp-card__eyebrow"><?php esc_html_e( 'For supporters in India', 'ababil-player-pro' ); ?></span>
						<h2><?php esc_html_e( 'Pay with UPI', 'ababil-player-pro' ); ?></h2>
						<div class="abp-upi">
							<img src="<?php echo esc_url( $plugin_url . 'img/upi-qr.png' ); ?>" alt="<?php esc_attr_e( 'UPI QR code', 'ababil-player-pro' ); ?>" width="280" height="332" />
							<div class="abp-upi__meta">
								<p><?php esc_html_e( 'Scan the QR with GPay, PhonePe, Paytm or any UPI app.', 'ababil-player-pro' ); ?></p>
								<p class="abp-upi__id">
									<span><?php echo esc_html( $upi_id ); ?></span>
									<button type="button" class="abp-btn abp-btn--ghost" data-abp-copy="<?php echo esc_attr( $upi_id ); ?>"><?php esc_html_e( 'Copy UPI ID', 'ababil-player-pro' ); ?></button>
								</p>
							</div>
						</div>
					</article>
				</section>

				<footer class="abp-about__footer">
					<p>
						<?php esc_html_e( 'Ababil Player Pro is licensed under the GNU General Public License v2 or later. Ababil Player Pro is an independent project and is not affiliated with or endorsed by any other player.', 'ababil-player-pro' ); ?>
					</p>
				</footer>
			</div>
		</div>

		<style>
			.abp-about-wrap { margin: 16px 20px 40px 2px; }
			.abp-about {
				--abp-green: #16a34a;
				--abp-green-dark: #15803d;
				--abp-ink: #111827;
				--abp-muted: #6b7280;
				font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
				color: var(--abp-ink);
				max-width: 1040px;
			}
			.abp-about__hero {
				padding: 34px 36px 30px;
				border-radius: 18px;
				color: #fff;
				background:
					radial-gradient(120% 160% at 100% 0%, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 45%),
					linear-gradient(135deg, #15803d 0%, #16a34a 55%, #22c55e 100%);
				box-shadow: 0 18px 40px -24px rgba(21, 128, 61, .8);
			}
			.abp-about__brand { display: flex; align-items: center; gap: 16px; }
			.abp-about__brand h1 { margin: 0; color: #fff; font-size: 28px; line-height: 1.1; letter-spacing: -.3px; }
			.abp-about__icon { border-radius: 14px; background: rgba(255,255,255,.14); padding: 6px; }
			.abp-about__tagline { margin: 4px 0 0; color: rgba(255,255,255,.85); font-size: 14px; }
			.abp-about__version { margin-left: auto; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(255,255,255,.18); border: 1px solid rgba(255,255,255,.25); }
			.abp-about__lead { margin: 18px 0 0; max-width: 780px; font-size: 15px; line-height: 1.65; color: rgba(255,255,255,.95); }
			.abp-about__lead--muted { margin-top: 8px; font-size: 13px; color: rgba(255,255,255,.75); }
			.abp-about__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; margin-top: 18px; }
			.abp-card { padding: 26px 28px; background: #fff; border: 1px solid #e5e7eb; border-radius: 16px; box-shadow: 0 1px 2px rgba(17,24,39,.04); }
			.abp-card--wide { grid-column: 1 / -1; }
			.abp-card__eyebrow { display: inline-block; margin-bottom: 10px; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--abp-green-dark); }
			.abp-card h2 { margin: 0 0 8px; font-size: 22px; line-height: 1.2; }
			.abp-card p { margin: 0 0 16px; color: var(--abp-muted); font-size: 14px; line-height: 1.6; }
			.abp-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 10px; border: 1px solid transparent; font-size: 14px; font-weight: 600; line-height: 1; text-decoration: none; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease, background .12s ease; }
			.abp-btn:hover { transform: translateY(-1px); }
			.abp-btn--dark { color: #fff; background: var(--abp-ink); }
			.abp-btn--dark:hover { color: #fff; background: #000; }
			.abp-btn--ghost { color: var(--abp-green-dark); background: #f0fdf4; border-color: #bbf7d0; }
			.abp-btn--ghost:hover { background: #dcfce7; }
			.abp-paypal { min-height: 48px; }
			.abp-amounts { display: flex; gap: 8px; margin-bottom: 14px; }
			.abp-amount { padding: 7px 16px; border-radius: 999px; border: 1px solid #d1d5db; background: #fff; color: var(--abp-ink); font-size: 14px; font-weight: 600; cursor: pointer; }
			.abp-amount:hover { border-color: var(--abp-green); }
			.abp-amount.is-active { background: #f0fdf4; border-color: var(--abp-green); color: var(--abp-green-dark); }
			.abp-paypal__note { margin: 0; padding: 10px 12px; border-radius: 8px; background: #fff7ed; color: #9a3412; font-size: 12px; }
			.abp-upi { display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }
			.abp-upi img { width: 280px; height: auto; border: 1px solid #e5e7eb; border-radius: 14px; }
			.abp-upi__meta { flex: 1 1 320px; }
			.abp-upi__meta p { margin: 0 0 12px; color: var(--abp-muted); font-size: 14px; }
			.abp-upi__id { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; color: var(--abp-ink) !important; font-weight: 600; font-size: 16px !important; }
			.abp-about__footer { margin-top: 18px; padding: 0 4px; color: #9ca3af; font-size: 12px; line-height: 1.6; }
			.abp-about__footer p { margin: 0; }
			@media (max-width: 782px) {
				.abp-about__grid { grid-template-columns: 1fr; }
				.abp-about__hero { padding: 24px; }
				.abp-about__brand { flex-wrap: wrap; }
				.abp-about__version { margin-left: 0; }
			}
		</style>
		<script>
			document.querySelectorAll( '[data-abp-copy]' ).forEach( function ( button ) {
				button.addEventListener( 'click', function () {
					var value = button.getAttribute( 'data-abp-copy' );
					var done = function () {
						var old = button.textContent;
						button.textContent = <?php echo wp_json_encode( __( 'Copied!', 'ababil-player-pro' ) ); ?>;
						window.setTimeout( function () { button.textContent = old; }, 1500 );
					};
					if ( navigator.clipboard && navigator.clipboard.writeText ) {
						navigator.clipboard.writeText( value ).then( done );
					} else {
						var input = document.createElement( 'input' );
						input.value = value;
						document.body.appendChild( input );
						input.select();
						document.execCommand( 'copy' );
						document.body.removeChild( input );
						done();
					}
				} );
			} );
		</script>
		<?php
	}
}

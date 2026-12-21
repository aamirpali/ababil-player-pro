<?php
/**
 * Database upgrade dispatcher.
 *
 * @package AbabilPlayerPro
 * @subpackage Database\Upgrades
 */

namespace AbabilPlayerPro\Database\Upgrades;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Plugin;

require_once __DIR__ . '/MediaPostTypeUpgrade.php';

/**
 * Runs all registered per-version upgrade routines.
 */
class Upgrades {

	/**
	 * Execute pending upgrades.
	 *
	 * @return void
	 */
	public function migrate() {
		// Rename legacy media post type/taxonomy before anything reads them.
		( new MediaPostTypeUpgrade() )->run();

		// Free-side upgrades (always run).
		( new OnboardingBackfillUpgrade() )->run();

		if ( Plugin::isPro() ) {
			( new VisitsUpgrade() )->run();
			( new TransientsUpgrade() )->run();
			( new BunnyWebhookUpgrade() )->run();
		}
	}
}

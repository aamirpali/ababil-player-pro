import { __ } from '@wordpress/i18n';
import { Sparkles } from 'lucide-react';
import PromoBanner from './PromoBanner';

export const MCP_PROMO_KEY = 'ababilPlayerMcpPromoDismissed';

const EXAMPLES = [
	__( 'Create a video from a link', 'ababil-player-pro' ),
	__( 'Ask for your video analytics', 'ababil-player-pro' ),
];

/**
 * Promo showcasing the AI capabilities. Placement and gating live in
 * DashboardPromos — this is just the copy.
 *
 * @param {Object}   props
 * @param {Function} props.onDismiss Called after the dismissal is stored.
 */
const McpPromoBanner = ( { onDismiss } ) => (
	<PromoBanner
		storageKey={ MCP_PROMO_KEY }
		onDismiss={ onDismiss }
		icon={
			<Sparkles className="size-5 text-brand-primary-600" aria-hidden="true" />
		}
		title={ __( 'Explore Ababil Player Pro AI Abilities', 'ababil-player-pro' ) }
		chips={ EXAMPLES }
		ctaLabel={ __( 'Set up AI', 'ababil-player-pro' ) }
		ctaHref={ `${ window.location.pathname }?page=ababil-dashboard&tab=Settings&section=mcp` }
	/>
);

export default McpPromoBanner;

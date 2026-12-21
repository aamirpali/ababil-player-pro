/**
 * Single source of truth for the Settings area. Every consumer — sidebar,
 * router, redirect rules, option-key callers — derives from the exports here.
 *
 * Adding a new leaf = one entry in SETTINGS_PAGES + (if new option) one entry
 * in OPTION_KEYS. The sidebar, routing, and Save wiring follow automatically.
 */
import { __ } from '@wordpress/i18n';
import {
	Palette,
	FolderOpen,
	BarChart3,
	SlidersHorizontal,
	Code2,
	Trash2,
	HeartHandshake,
	LineChart,
	Youtube,
	Mail,
	Cloud,
	Webhook,
	Gauge,
	Bot,
} from 'lucide-react';

import BrandingPage from './general/BrandingPage';
import MediaHubPage from './general/MediaHubPage';
import ViewingAnalyticsPage from './general/ViewingAnalyticsPage';
import PresetsPage from './general/PresetsPage';
import CustomCssPage from './general/CustomCssPage';
import UninstallPage from './general/UninstallPage';
import ContributePage from './general/ContributePage';

import GoogleAnalyticsPage from './integrations/GoogleAnalyticsPage';
import YouTubePage from './integrations/YouTubePage';
import EmailCapturePage from './integrations/EmailCapturePage';
import BunnyNetPage from './integrations/BunnyNetPage';
import WebhooksPage from './integrations/WebhooksPage';

import PerformancePage from './PerformancePage';
import McpPage from './general/McpPage';

export const SETTINGS_PAGES = [
	{
		slug: 'branding',
		label: __( 'Branding', 'ababil-player-pro' ),
		icon: Palette,
		group: 'general',
		component: BrandingPage,
		pro: false,
	},
	{
		slug: 'media-hub',
		label: __( 'Media Hub', 'ababil-player-pro' ),
		icon: FolderOpen,
		group: 'general',
		component: MediaHubPage,
		pro: false,
	},
	{
		slug: 'viewing-analytics',
		label: __( 'Video Analytics', 'ababil-player-pro' ),
		icon: BarChart3,
		group: 'general',
		component: ViewingAnalyticsPage,
		pro: true,
	},
	{
		slug: 'presets',
		label: __( 'Presets', 'ababil-player-pro' ),
		icon: SlidersHorizontal,
		group: 'general',
		component: PresetsPage,
		pro: true,
	},
	{
		slug: 'custom-css',
		label: __( 'Custom CSS', 'ababil-player-pro' ),
		icon: Code2,
		group: 'general',
		component: CustomCssPage,
		pro: true,
	},
	{
		slug: 'uninstall',
		label: __( 'Uninstall Options', 'ababil-player-pro' ),
		icon: Trash2,
		group: 'general',
		component: UninstallPage,
		pro: false,
	},
	{
		slug: 'contribute',
		label: __( 'Contribute', 'ababil-player-pro' ),
		icon: HeartHandshake,
		group: 'general',
		component: ContributePage,
		pro: false,
	},
	{
		slug: 'google-analytics',
		label: __( 'Google Analytics', 'ababil-player-pro' ),
		icon: LineChart,
		group: 'integrations',
		component: GoogleAnalyticsPage,
		pro: true,
	},
	{
		slug: 'youtube',
		label: __( 'YouTube', 'ababil-player-pro' ),
		icon: Youtube,
		group: 'integrations',
		component: YouTubePage,
		pro: false,
	},
	{
		slug: 'email-capture',
		label: __( 'Email Capture', 'ababil-player-pro' ),
		icon: Mail,
		group: 'integrations',
		component: EmailCapturePage,
		pro: true,
		skeletonCards: 2,
	},
	{
		slug: 'bunny-net',
		label: __( 'Bunny.net', 'ababil-player-pro' ),
		icon: Cloud,
		group: 'integrations',
		component: BunnyNetPage,
		pro: true,
	},
	{
		slug: 'webhooks',
		label: __( 'Webhooks', 'ababil-player-pro' ),
		icon: Webhook,
		group: 'integrations',
		component: WebhooksPage,
		pro: true,
		requiresProPlugin: true,
		requireManageOptions: true,
	},
	{
		slug: 'mcp',
		label: __( 'AI Abilities & MCP', 'ababil-player-pro' ),
		icon: Bot,
		group: 'integrations',
		component: McpPage,
		pro: false,
		requireManageOptions: true,
	},

	{
		slug: 'performance',
		label: __( 'Performance', 'ababil-player-pro' ),
		icon: Gauge,
		group: 'performance',
		component: PerformancePage,
		pro: false,
	},
];

export const GROUPS = [
	{ key: 'general', label: __( 'General', 'ababil-player-pro' ) },
	{ key: 'integrations', label: __( 'Integrations', 'ababil-player-pro' ) },
	{ key: 'performance', label: __( 'Performance', 'ababil-player-pro' ) },
];

export const DEFAULT_SLUG = 'branding';

export const OPTION_KEYS = {
	branding: 'ababil_player_pro_branding',
	mediaHubWidth: 'ababil_player_pro_instant_video_width',
	mediaHubSync: 'ababil_player_pro_media_hub_sync_default',
	analytics: 'ababil_player_pro_analytics',
	presets: 'ababil_player_pro_presets',
	audioPresets: 'ababil_player_pro_audio_presets',
	uninstall: 'ababil_player_pro_uninstall',
	usageOptin: 'ababil-player-pro_usage_optin',
	googleAnalytics: 'ababil_player_pro_google_analytics',
	youtube: 'ababil_player_pro_youtube',
	mailchimp: 'ababil_player_pro_mailchimp',
	mailerlite: 'ababil_player_pro_mailerlite',
	activecampaign: 'ababil_player_pro_activecampaign',
	fluentcrm: 'ababil_player_pro_fluentcrm',
	bunnyStream: 'ababil_player_pro_bunny_stream',
	bunnyStreamPublic: 'ababil_player_pro_bunny_stream_public',
	bunnyStreamPrivate: 'ababil_player_pro_bunny_stream_private',
	bunnyPullZones: 'ababil_player_pro_bunny_pull_zones',
	performance: 'ababil_player_pro_performance',
	mcp: 'ababil_player_pro_mcp',
};

export const BUNNY_STREAM_KEYS = [
	OPTION_KEYS.bunnyStream,
	OPTION_KEYS.bunnyStreamPublic,
	OPTION_KEYS.bunnyStreamPrivate,
	OPTION_KEYS.bunnyPullZones,
];

export const WEBHOOK_ENTITY = [ 'ababil-player-pro', 'webhook' ];

export const findPage = ( slug ) =>
	SETTINGS_PAGES.find( ( page ) => page.slug === slug ) || null;

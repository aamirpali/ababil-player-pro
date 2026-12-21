import React from 'react';
import { __ } from '@wordpress/i18n';
import PluginRecommendations from './PluginRecommendations';

const MEMBERS_URL = 'https://github.com/aamirpali/ababil-members';
const A_PATH = 'M12 2 22 22h-4.2l-2-4.4H8.2l-2 4.4H2L12 2Zm0 6.6L9.2 14h5.6L12 8.6Z';

const MembersIcon = () => (
	<svg
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path fillRule="evenodd" clipRule="evenodd" d={ A_PATH } fill="#16a34a" />
	</svg>
);

const ExtendPlugins = ( { layout = 'inline' } ) => {
	const integrations = [
		{
			id: 'ababil-members',
			badgeText: __( 'Free', 'ababil-player-pro' ),
			svg: <MembersIcon />,
			title: __( 'Ababil Members', 'ababil-player-pro' ),
			description: __(
				'Turn your WordPress site into a Social community with profiles, members, followers, messaging and activity.',
				'ababil-player-pro'
			),
			slug: 'ababil-members',
			name: __( 'Ababil Members', 'ababil-player-pro' ),
		},
	];

	const renderActionButton = () => (
		<a
			className="no-underline hover:no-underline text-button-primary text-sm font-medium"
			href={ MEMBERS_URL }
			target="_blank"
			rel="noopener noreferrer"
		>
			{ __( 'Install', 'ababil-player-pro' ) }
			<span className="sr-only">
				{ __( '(opens in a new tab)', 'ababil-player-pro' ) }
			</span>
		</a>
	);

	return (
		<PluginRecommendations
			integrations={ integrations }
			renderActionButton={ renderActionButton }
			layout={ layout }
		/>
	);
};

export default ExtendPlugins;

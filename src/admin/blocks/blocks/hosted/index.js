import { __ } from '@wordpress/i18n';
import edit from './edit';
import blockOptions from '../block-options';
import metadata from './block.json';
export { metadata };

/**
 * Block Name
 */
export const name = 'ababil-player-pro/self-hosted';

/**
 * Block Options
 */
export const options = {
	...blockOptions,

	usesContext: [ 'ababil-player-pro/playlist-media-id' ],

	variations: [
		...( ababilPlayer?.isPremium
			? [
					{
						name: 'private',
						title: __( 'Ababil Private Video', 'ababil-player-pro' ),
						icon: (
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="ababil-block-icon"
							>
								<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
								<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
							</svg>
						),
						description: __(
							'Private video self-hosted block.',
							'ababil-player-pro'
						),
						attributes: { visibility: 'private' },
					},
			  ]
			: [] ),
	],

	icon: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className="ababil-block-icon"
		>
			<polygon points="23 7 16 12 23 17 23 7"></polygon>
			<rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
		</svg>
	),

	edit,
};

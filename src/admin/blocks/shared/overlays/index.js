import { __ } from '@wordpress/i18n';
const { useState } = wp.element;
const { dispatch } = wp.data;
const { BaseControl, Button } = wp.components;

import ProBadge from '@/admin/blocks/shared/components/ProBadge';
import EditOverlay from './Edit';

import './index.scss';

const VideoOverlays = ( { setAttributes, attributes } ) => {
	// modal
	const { overlays } = attributes;
	const [ modal, setModal ] = useState( false );
	const openModal = () => setModal( true );
	const closeModal = () => setModal( false );

	const updateOverlayAttribute = ( updatedOverlays ) => {
		setAttributes( { overlays: updatedOverlays } );
	};

	return (
		<>
			<BaseControl>
				<Button
					isPrimary
					onClick={ () => {
						if ( ! ababilPlayer?.isPremium ) {
							dispatch( 'ababil-player-pro/player' ).setProModal( true );
							return;
						}
						openModal( 'new' );
					} }
				>
					{ !! overlays.length
						? __( 'Update Overlays', 'ababil-player-pro' )
						: __( 'Add Overlay', 'ababil-player-pro' ) }
					{ !! overlays.length && (
						<div className="ababil-overlays__count">{ overlays.length }</div>
					) }
				</Button>

				{ ! ababilPlayer?.isPremium && <ProBadge /> }
			</BaseControl>

			{ modal && (
				<EditOverlay
					closeModal={ closeModal }
					attributes={ attributes }
					setAttributes={ setAttributes }
					updateOverlayAttribute={ updateOverlayAttribute }
				/>
			) }
		</>
	);
};

export default VideoOverlays;

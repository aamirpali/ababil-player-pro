/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { useState } = wp.element;
const { dispatch, useSelect } = wp.data;
const { Button, Modal, BaseControl } = wp.components;

import './CollectionHeader.scss';
import BackButton from './BackButton';

export default () => {
	const [ modal, setModal ] = useState( false );
	const [ deleting, setDeleting ] = useState( false );
	const collection = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).currentCollection()
	);
	const type = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).requestType()
	);

	const deleteCollection = async () => {
		setDeleting( true );
		try {
			await wp.apiFetch( {
				path: `ababil-player-pro/v1/bunny/stream/collections/${ collection?.guid }`,
				method: 'DELETE',
				data: {
					type,
				},
			} );
			setModal( false );
			dispatch( 'ababil-player-pro/bunny-popup' ).setCollectionRequest( '' );
			dispatch( 'ababil-player-pro/bunny-popup' ).setVideosFetched( false );
		} catch ( e ) {
			setModal( false );
			dispatch( 'ababil-player-pro/bunny-popup' ).addError( e.message );
		} finally {
			setDeleting( false );
		}
	};

	return (
		<div className="ababil-stream-collection-header">
			<div>
				<BackButton
					onClick={ () => {
						dispatch( 'ababil-player-pro/bunny-popup' ).setCollectionRequest( '' );
						dispatch( 'ababil-player-pro/bunny-popup' ).setVideosFetched( false );
					} }
				>
					{ __( 'Back To Main Folder', 'ababil-player-pro' ) }
				</BackButton>
				<h2>{ collection.name }</h2>
			</div>
			<Button isDestructive onClick={ () => setModal( true ) }>
				{ __( 'Delete Collection', 'ababil-player-pro' ) }
			</Button>
			{ modal && (
				<Modal
					shouldCloseOnClickOutside={ false }
					overlayClassName="ababil-modal"
					title={ 'Delete Collection' }
					onRequestClose={ () => setModal( false ) }
				>
					<h2>
						{ /* eslint-disable-next-line @wordpress/i18n-no-flanking-whitespace -- the trailing space is part of the shipped msgid and is already translated in es/de/fr; removing it orphans those translations. Cleanup belongs with a catalog update. */ }
						{ __(
							'Are you sure you want to delete the collection? ',
							'ababil-player-pro'
						) }
					</h2>
					<p>
						{ __(
							'This will also delete all videos inside of the collection.',
							'ababil-player-pro'
						) }
					</p>
					<BaseControl>
						<Button
							isDestructive
							disabled={ deleting }
							isBusy={ deleting }
							onClick={ deleteCollection }
						>
							{ __( 'Delete', 'ababil-player-pro' ) }
						</Button>{ ' ' }
						<Button onClick={ () => setModal( false ) }>
							{ __( 'Cancel', 'ababil-player-pro' ) }
						</Button>
					</BaseControl>
				</Modal>
			) }
		</div>
	);
};

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { DropZone, DropZoneProvider, Notice } = wp.components;
const { useEffect } = wp.element;
const { dispatch, useSelect } = wp.data;

import './Popup.scss';

import Sidebar from './Sidebar';
import Videos from './video/Videos';
import Collections from './collections/Collections';
import Header from './Header';
import Footer from './Footer';
import CollectionHeader from './CollectionHeader';
import Uploads from './upload/Uploads';

import MediaPopupTemplate from '@/admin/blocks/shared/media/MediaPopupTemplate';

export default ( { onClose, onChoose } ) => {
	const isPrivate = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).isPrivate()
	);
	const uploads = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).uploads()
	);
	const currentCollection = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).currentCollection()
	);
	const errors = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).errors()
	);

	useEffect( () => {
		dispatch( 'ababil-player-pro/bunny-popup' ).setVideosFetched( false );
		dispatch( 'ababil-player-pro/bunny-popup' ).setCollections( [] );
		dispatch( 'ababil-player-pro/bunny-popup' ).setVideos( [] );
	}, [] );

	const onCloseConfirm = () => {
		if ( uploads.length ) {
			// eslint-disable-next-line no-alert -- Native confirm is the existing admin UX for discarding pending uploads; replacing it with a custom modal is out of scope here.
			const r = confirm( 'Discard your uploads?' );
			if ( r ) {
				onClose();
				dispatch( 'ababil-player-pro/bunny-popup' ).setUploads( [] );
			}
			return;
		}
		onClose();
	};

	const addUpload = ( files ) => {
		dispatch( 'ababil-player-pro/bunny-popup' ).addUploads( files );
	};
	const removeUpload = ( file ) => {
		dispatch( 'ababil-player-pro/bunny-popup' ).removeUpload( file );
	};

	/**
	 * Modal Title
	 *
	 * @return string
	 */
	const title = isPrivate
		? __( 'Private Stream Library', 'ababil-player-pro' )
		: __( 'Public Stream Library', 'ababil-player-pro' );

	/**
	 * Main Content
	 *
	 * @return {JSX.Element} The dropzone-wrapped popup body.
	 */
	const mainContent = () => {
		return (
			<DropZoneProvider className="ababil-stream-popup__dropzone">
				<div className="ababil-stream-popup__body">
					{ !! errors.length &&
						errors.map( ( error ) => {
							return (
								<Notice
									key={ error }
									className="ababil-stream-popup__notice"
									status="error"
									onRemove={ () =>
										dispatch( 'ababil-player-pro/bunny-popup' ).removeError( error )
									}
								>
									{ error }
								</Notice>
							);
						} ) }

					{ /* Show back button or collections */ }
					{ !! currentCollection ? <CollectionHeader /> : <Collections /> }

					<div className="ababil-stream-popup__layout">
						<Videos />
					</div>

					<DropZone label={ 'Drop files' } onFilesDrop={ addUpload } />
				</div>
			</DropZoneProvider>
		);
	};

	/**
	 * Modal Header
	 */
	const header = (
		<Header
			afterUpload={
				<Uploads
					uploads={ uploads }
					removeUpload={ removeUpload }
					isPrivate={ isPrivate }
				/>
			}
		/>
	);

	const sidebar = <Sidebar />;

	/**
	 * Modal Footer
	 */
	const footer = <Footer onChoose={ onChoose } />;

	return (
		<MediaPopupTemplate
			title={ title }
			header={ header }
			mainContent={ mainContent() }
			onClose={ onCloseConfirm }
			footer={ footer }
			sidebar={ sidebar }
		/>
	);
};

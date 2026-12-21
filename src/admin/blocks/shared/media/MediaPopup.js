/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const {
	Modal,
	Spinner,
	Button,
	BaseControl,
	Flex,
	FlexBlock,
	Notice,
	Card,
	CardBody,
	Disabled,
	DropZone,
	FormFileUpload,
	DropZoneProvider,
} = wp.components;
const { useEffect, useState, useRef } = wp.element;
import MediaItem from './MediaItem';
import MediaFolder from './MediaFolder';

import './MediaPopup.scss';

export default ( {
	onClose,
	title,
	header,
	onLoad,
	items,
	folders,
	fetching,
	progressMessage,
	onSelect,
	error,
	onDelete,
	onUpload,
	progress,
} ) => {
	const [ selected, setSelected ] = useState( {} );
	const [ deleteConfirm, setDeleteConfirm ] = useState( false );
	const buttonRef = useRef();

	useEffect( () => {
		if ( onLoad ) {
			onLoad();
		}
	}, [] );

	const bytesToSize = ( bytes ) => {
		const sizes = [ 'Bytes', 'KB', 'MB', 'GB', 'TB' ];
		// The sole caller already coerces with `|| 0`, so this is only loose to
		// leave the shipped behaviour untouched in a translation release.
		// eslint-disable-next-line eqeqeq -- see above
		if ( bytes == 0 ) {
			return '0 Byte';
		}
		const i = parseInt( Math.floor( Math.log( bytes ) / Math.log( 1024 ) ) );
		return Math.round( bytes / Math.pow( 1024, i ), 2 ) + ' ' + sizes[ i ];
	};

	const toDate = ( d ) => {
		d = new Date( d );
		let hours = d.getHours();
		let minutes = d.getMinutes();
		const ampm = hours >= 12 ? 'pm' : 'am';
		hours = hours % 12;
		hours = hours ? hours : 12;
		minutes = minutes < 10 ? '0' + minutes : minutes;

		return (
			d.getDate() +
			'-' +
			( d.getMonth() + 1 ) +
			'-' +
			d.getFullYear() +
			' at ' +
			hours +
			':' +
			minutes +
			ampm
		);
	};

	const deleteSelected = () => {
		onDelete( selected );
		setDeleteConfirm( false );
	};

	const isSelected = () => {
		return Object.keys( selected || {} ).length;
	};

	const sidebarContent = () => {
		if ( ! isSelected() ) {
			return <></>;
		}
		return (
			<div className="ababil-player-pro__media-modal-sidebar-content">
				<BaseControl>
					<Disabled key={ selected.id }>
						{ selected?.thumbnail ? (
							<img
								src={ selected?.thumbnail }
								alt=""
								style={ { maxWidth: '100%' } }
							/>
						) : (
							<video preload="metadata">
								<source src={ selected.previewUrl } />
							</video>
						) }
					</Disabled>
				</BaseControl>
				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Name', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 style={ { marginTop: '5px' } }>{ selected.title }</h3>
				</BaseControl>

				{ !! selected?.visibility && (
					<BaseControl>
						<BaseControl.VisualLabel>
							{ __( 'Visibility', 'ababil-player-pro' ) }
						</BaseControl.VisualLabel>
						<h3 style={ { marginTop: '5px' } }>{ selected.visibility }</h3>
					</BaseControl>
				) }

				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Size', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 style={ { marginTop: '5px' } }>
						{ bytesToSize( selected?.size || 0 ) }
					</h3>
				</BaseControl>

				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Created', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 style={ { marginTop: '5px' } }>
						{ toDate( selected?.created_at ) }
					</h3>
				</BaseControl>

				<BaseControl>
					{ deleteConfirm ? (
						<Card>
							<CardBody>
								<p>
									<strong>Are you sure?</strong>
								</p>
								<p>Are you sure you want to delete this video?</p>
								<Button isDestructive onClick={ deleteSelected }>
									Yes
								</Button>
								<Button onClick={ () => setDeleteConfirm( false ) }>
									Cancel
								</Button>
							</CardBody>
						</Card>
					) : (
						<Button
							isDestructive
							onClick={ () => {
								setDeleteConfirm( ! deleteConfirm );
							} }
						>
							{ __( 'Delete video', 'ababil-player-pro' ) }
						</Button>
					) }
				</BaseControl>
			</div>
		);
	};

	const selectVideo = () => {
		if ( selected ) {
			onSelect( selected );
			onClose();
		}
	};

	const itemsContent = () => {
		if ( fetching ) {
			return (
				<Flex className="ababil-player-pro__media-loading">
					<FlexBlock style={ { textAlign: 'center' } }>
						{ progress ? (
							<>
								<div>
									<strong>
										{ progressMessage || __( 'Uploading', 'ababil-player-pro' ) }
									</strong>
								</div>
								<div>
									{ __(
										"Please don't navigate away from this page.",
										'ababil-player-pro'
									) }
								</div>
								<progress
									className="ababil-progress"
									max="100"
									value={ progress }
									style={ { width: '100px' } }
								></progress>
							</>
						) : (
							<Spinner />
						) }
					</FlexBlock>
				</Flex>
			);
		}

		if ( ! items?.length ) {
			return (
				<Flex align-items="center" className="ababil-player-pro__media-not-found">
					<div>
						<h2>Drop video files here to upload</h2>
						<p>or browse for a video</p>
						<FormFileUpload
							isSecondary
							accept="video/mp4,video/x-m4v,video/*"
							onChange={ ( e ) => {
								if ( ! e.target.files ) {
									return;
								}
								onUpload( e.target.files );
								jQuery( e.target ).val( null );
							} }
						>
							{ __( 'Upload New Video', 'ababil-player-pro' ) }
						</FormFileUpload>
					</div>
				</Flex>
			);
		}

		return (
			<div className="ababil-player-pro__media-list">
				<h2>{ title }</h2>

				{ folders && (
					<div className="ababil-player-pro__media-list-folders">
						{ folders.map( ( folder ) => {
							return <MediaFolder key={ folder.id } item={ folder } />;
						} ) }
					</div>
				) }

				<div className="ababil-player-pro__media-list-items">
					{ items.map( ( item ) => {
						return (
							<MediaItem
								item={ item }
								key={ item.id }
								onClick={ () => {
									if ( selected === item ) {
										setSelected( {} );
									} else {
										setSelected( item );
									}
								} }
								className={ selected === item ? 'is-selected' : '' }
							/>
						);
					} ) }
				</div>
			</div>
		);
	};

	return (
		<Modal
			isFullScreen
			title={ header ? header : __( 'Add Media', 'ababil-player-pro' ) }
			onRequestClose={ onClose }
			className="ababil-player-pro__media-modal ababil-player-pro__full-modal"
			overlayClassName="ababil-player-pro__modal-overlay"
		>
			<div className="ababil-player-pro__media-modal-layout" data-cy="media-modal">
				<div className="ababil-player-pro__media-modal-header">
					<div className="ababil-media-popup__upload">
						<FormFileUpload
							isPrimary
							accept="video/mp4,video/x-m4v,video/*"
							onChange={ ( e ) => {
								if ( ! e.target.files ) {
									return;
								}
								onUpload( e.target.files );
								jQuery( e.target ).val( null );
							} }
						>
							{ __( 'Upload New Video', 'ababil-player-pro' ) }
						</FormFileUpload>
						<div className="ababil-media-popup__upload-text">
							{ __( 'Or drag a file here to upload.', 'ababil-player-pro' ) }
						</div>
					</div>
					{ error && (
						<Notice status="error" isDismissible={ false }>
							{ error }
						</Notice>
					) }
				</div>
				<div className="ababil-player-pro__media-modal-content">
					<DropZoneProvider>
						{ itemsContent() }
						<DropZone label={ 'Drop files' } onFilesDrop={ onUpload } />
					</DropZoneProvider>
				</div>
				<div className="ababil-player-pro__media-modal-sidebar">
					{ sidebarContent() }
				</div>
				<div className="ababil-player-pro__media-modal-footer">
					<Button
						isPrimary
						disabled={ ! isSelected() }
						onClick={ selectVideo }
						ref={ buttonRef }
					>
						{ __( 'Choose', 'ababil-player-pro' ) }
					</Button>
				</div>
			</div>
		</Modal>
	);
};

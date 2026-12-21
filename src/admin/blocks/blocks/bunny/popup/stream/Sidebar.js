import { __ } from '@wordpress/i18n';
const { Button, BaseControl, Disabled, Card, CardBody } = wp.components;
const { useState, useEffect } = wp.element;
const { dispatch, useSelect } = wp.data;

import {
	isSelectable,
	getStatusText,
	getLengthToTime,
	stampToDate,
	bytesToSize,
} from './utils';

import './Sidebar.scss';

export default () => {
	const [ deleteConfirm, setDeleteConfirm ] = useState( false );
	const [ deleting, setDeleting ] = useState( false );
	const [ video, setVideo ] = useState( null );

	const isPrivate = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).isPrivate()
	);
	const selectedId = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).ui( 'selectedId' )
	);
	const videos = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).videos()
	);

	useEffect( () => {
		setVideo(
			selectedId ? videos.find( ( item ) => item.guid === selectedId ) : null
		);
	}, [ videos, selectedId ] );

	const onDelete = async () => {
		await wp.apiFetch( {
			path: `ababil-player-pro/v1/bunny/stream/videos/${ video.id }`,
			method: 'DELETE',
			data: {
				type: isPrivate ? 'private' : 'public',
			},
		} );
		dispatch( 'ababil-player-pro/bunny-popup' ).removeVideo( video );
		dispatch( 'ababil-player-pro/bunny-popup' ).setUI( 'selectedId', null );
		setDeleting( false );
		setDeleteConfirm( false );
	};

	if ( ! video ) {
		return '';
	}

	const getThumbnail = ( item ) => {
		return isPrivate ? item?.webPURLSigned : item?.webPURL;
	};

	return (
		video && (
			<div className="ababil-player-pro__media-modal-sidebar-content">
				<BaseControl className="ababil-stream-sidebar__preview">
					<Disabled key={ video.id }>
						{ isSelectable( video ) && getThumbnail( video ) && (
							<img
								src={ getThumbnail( video ) }
								alt=""
								className="ababil-stream-sidebar__preview-img"
							/>
						) }
					</Disabled>
					<Button
						isSmall
						isPrimary
						isBusy={ ! isSelectable( video ) }
						className={ `ababil-stream-sidebar__badge ${
							isSelectable( video ) ? 'is-selectable' : ''
						}` }
					>
						{ getStatusText( video ) }
					</Button>
				</BaseControl>
				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Name', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 className="ababil-stream-sidebar__control">{ video.title }</h3>
				</BaseControl>

				{ !! video?.visibility && (
					<BaseControl>
						<BaseControl.VisualLabel>
							{ __( 'Visibility', 'ababil-player-pro' ) }
						</BaseControl.VisualLabel>
						<h3 className="ababil-stream-sidebar__control">
							{ video.visibility }
						</h3>
					</BaseControl>
				) }

				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Size', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 className="ababil-stream-sidebar__control">
						{ bytesToSize( video?.size || 0 ) }
					</h3>
				</BaseControl>

				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Length', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 className="ababil-stream-sidebar__control">
						{ getLengthToTime( video?.length ) }
					</h3>
				</BaseControl>

				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Created', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<h3 className="ababil-stream-sidebar__control">
						{ stampToDate( video?.created_at ) }
					</h3>
				</BaseControl>

				<BaseControl>
					{ deleteConfirm ? (
						<Card>
							<CardBody>
								<p>
									<strong>{ __( 'Are you sure?', 'ababil-player-pro' ) }</strong>
								</p>
								<p>
									{ __(
										'Are you sure you want to delete this video?',
										'ababil-player-pro'
									) }
								</p>
								<Button
									isDestructive
									disabled={ deleting }
									isBusy={ deleting }
									onClick={ ( e ) => {
										e.preventDefault();
										onDelete();
										setDeleting( true );
									} }
								>
									{ __( 'Yes', 'ababil-player-pro' ) }
								</Button>
								<Button onClick={ () => setDeleteConfirm( false ) }>
									{ __( 'Cancel', 'ababil-player-pro' ) }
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
		)
	);
};

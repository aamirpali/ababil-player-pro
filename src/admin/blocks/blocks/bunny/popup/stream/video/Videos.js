import { __ } from '@wordpress/i18n';
const { useState, useEffect, Fragment } = wp.element;
const { Flex, FormFileUpload, Notice } = wp.components;
const { dispatch, useSelect } = wp.data;
import Video from './Video';
import './Videos.scss';

import Loading from '../Loading';

export default () => {
	const [ selected, setSelected ] = useState( false );
	const [ notice, setNotice ] = useState( '' );
	const fetched = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).videosFetched()
	);
	const videos = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).videos()
	);
	const type = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).requestType()
	);
	const collection = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).currentCollection()
	);

	// fetch videos
	useEffect( () => {
		if ( ! fetched ) {
			fetch();
		}
	}, [ fetched ] );

	// sync every 5 seconds
	useEffect( () => {
		const interval = setInterval( () => {
			fetch( { sync: true } );
		}, 3000 );
		return () => clearInterval( interval );
	}, [ fetched ] );

	// fetch videos
	const fetch = async ( { sync } = { sync: false } ) => {
		try {
			const response = await wp.apiFetch( {
				path: wp.url.addQueryArgs( `ababil-player-pro/v1/bunny/stream/videos`, {
					type,
					...( collection?.guid ? { collection: collection?.guid } : {} ),
					items_per_page: 500,
				} ),
			} );
			dispatch( 'ababil-player-pro/bunny-popup' ).setVideos( response?.items );
			setNotice( '' );
		} catch ( e ) {
			if ( e?.data?.status === 401 ) {
				setNotice(
					__(
						'Please wait. Pullzone cache is clearing. This may take a minute or two...',
						'ababil-player-pro'
					)
				);
				return;
			}

			if ( ! sync ) {
				dispatch( 'ababil-player-pro/bunny-popup' ).addError( e.message );
			}
		} finally {
			dispatch( 'ababil-player-pro/bunny-popup' ).setVideosFetched( true );
		}
	};

	// default no video content
	const renderDefaultContent = () => {
		return (
			<Flex
				align="center"
				justify="center"
				className="ababil-stream-videos__empty"
			>
				<div>
					<h2>{ __( 'Drop video files here to upload', 'ababil-player-pro' ) }</h2>
					<p>{ __( 'or browse for a video', 'ababil-player-pro' ) }</p>
					<FormFileUpload
						isSecondary
						accept="video/mp4,video/x-m4v,video/*"
						onChange={ ( e ) => {
							if ( ! e.target.files ) {
								return;
							}
							dispatch( 'ababil-player-pro/bunny-popup' ).addUploads(
								e.target.files
							);
							jQuery( e.target ).val( null );
						} }
					>
						{ __( 'Upload New Video', 'ababil-player-pro' ) }
					</FormFileUpload>
				</div>
			</Flex>
		);
	};

	if ( notice ) {
		return (
			<Notice status="warning" isDismissible={ false }>
				<div className="ababil-stream-videos__notice">
					<Loading className="ababil-stream-videos__loading" />
					{ notice }
				</div>
			</Notice>
		);
	}

	// still loading
	if ( ! fetched ) {
		return <Loading className="ababil-stream-videos__loading" />;
	}

	// render
	return (
		<Fragment>
			{ videos && !! videos.length ? (
				<div>
					{ ! collection?.guid && <h2>{ __( 'Videos', 'ababil-player-pro' ) }</h2> }
					{ videos.map( ( video ) => {
						if ( video?.collectionId !== ( collection?.guid || '' ) ) {
							return null;
						}
						return (
							<Video
								key={ video.id }
								video={ video }
								onClick={ () => {
									setSelected( selected.guid === video.guid ? {} : video );
								} }
								selected={ selected.guid === video.guid }
							/>
						);
					} ) }
				</div>
			) : (
				renderDefaultContent()
			) }
		</Fragment>
	);
};

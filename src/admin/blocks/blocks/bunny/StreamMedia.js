import { __ } from '@wordpress/i18n';
const { useEffect } = wp.element;
const { dispatch } = wp.data;

import './popup/stream/store/store';
import StreamPopup from './popup/stream/Popup';

export default ( { closePopup, onSelect, isPrivate } ) => {
	const onChoose = ( video ) => {
		video.url = video.playlistURL;
		video.thumbnail = video.thumbnailURL;
		video.preview = video.webPURL;
		onSelect( video );
	};

	// set privacy option in store
	useEffect( () => {
		dispatch( 'ababil-player-pro/bunny-popup' ).setIsPrivate( isPrivate );
	}, [ isPrivate ] );

	// render template
	return (
		<StreamPopup
			onClose={ closePopup }
			onChoose={ onChoose }
			header={
				isPrivate
					? __( 'Private Stream Library', 'ababil-player-pro' )
					: __( 'Public Stream Library', 'ababil-player-pro' )
			}
			title={
				isPrivate
					? __( 'Private Video Stream', 'ababil-player-pro' )
					: __( 'Public Video Stream', 'ababil-player-pro' )
			}
		/>
	);
};

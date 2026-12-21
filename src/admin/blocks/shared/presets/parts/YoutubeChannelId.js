/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { TextControl, ExternalLink, Button } = wp.components;
const { useState, useEffect } = wp.element;
const { useSelect, dispatch } = wp.data;

import './YoutubeChannelId.scss';

export default ( { onClose, value, setValue } ) => {
	const [ saving, setSaving ] = useState( false );

	const userCanReadSettings = wp.data.useSelect( ( select ) =>
		select( 'core' ).canUser( 'read', 'settings' )
	);

	const youtube = useSelect( ( select ) => {
		return select( 'ababil-player-pro/player' ).youtube();
	} );

	useEffect( () => {
		setValue( youtube.channel_id );
	}, [ youtube?.channel_id ] );

	const handleSubmit = async ( e ) => {
		e.preventDefault();
		setSaving( true );
		dispatch( 'ababil-player-pro/player' ).updateYoutube( { channel_id: value } );

		const data = {
			...youtube,
			...{ channel_id: value },
		};

		try {
			const response = await wp.apiFetch( {
				path: 'wp/v2/settings',
				method: 'POST',
				data: {
					ababil_player_pro_youtube: data,
				},
			} );
			if ( response?.ababil_player_pro_youtube ) {
				dispatch( 'ababil-player-pro/player' ).setYoutube(
					response?.ababil_player_pro_youtube
				);
				onClose();
			}
		} catch ( saveError ) {
		} finally {
			setSaving( false );
		}
	};

	// use must be able to read settings
	if ( ! userCanReadSettings ) {
		return '';
	}

	return (
		<form onSubmit={ handleSubmit }>
			<TextControl
				className="ababil-youtube-channel__input"
				label={ __( 'Youtube Channel ID', 'ababil-player-pro' ) }
				help={
					<p>
						<ExternalLink href="https://support.google.com/youtube/answer/3250431?hl=en">
							{ __( 'Find my channel id', 'ababil-player-pro' ) }
						</ExternalLink>
					</p>
				}
				value={ value }
				onChange={ ( channelId ) => setValue( channelId ) }
				// required
			/>

			<Button
				disabled={ saving }
				isBusy={ saving }
				className="ababil-youtube-channel__button"
				isPrimary
				type="submot"
			>
				{ __( 'Save', 'ababil-player-pro' ) }
			</Button>
			<Button
				onClick={ onClose }
				className="ababil-youtube-channel__button"
				isTertiary
			>
				{ __( 'Cancel', 'ababil-player-pro' ) }
			</Button>
		</form>
	);
};

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { ToggleControl, BaseControl } = wp.components;

export default function ( { state, updateState, className } ) {
	return (
		<div className={ className }>
			<BaseControl>
				<h3>{ __( 'Controls', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--large-play">
				<ToggleControl
					label={ __( 'Large Play Button', 'ababil-player-pro' ) }
					help={ __(
						'Adds a large play button over the top of the player.',
						'ababil-player-pro'
					) }
					onChange={ ( play ) => {
						updateState( { 'play-large': play } );
					} }
					checked={ state[ 'play-large' ] }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--rewind">
				<ToggleControl
					label={ __( 'Rewind', 'ababil-player-pro' ) }
					help={ __(
						'Adds a 10 second rewind button to the player.',
						'ababil-player-pro'
					) }
					onChange={ ( rewind ) => {
						updateState( { rewind } );
					} }
					checked={ state.rewind }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--play">
				<ToggleControl
					label={ __( 'Small Play Button', 'ababil-player-pro' ) }
					help={ __(
						'Adds a small play button to the bottom of the player.',
						'ababil-player-pro'
					) }
					onChange={ ( play ) => {
						updateState( { play } );
					} }
					checked={ state.play }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--fast-forward">
				<ToggleControl
					label={ __( 'Fast Forward', 'ababil-player-pro' ) }
					help={ __(
						'Adds a 10 second rewind button to the player.',
						'ababil-player-pro'
					) }
					onChange={ ( value ) => {
						updateState( { 'fast-forward': value } );
					} }
					checked={ state[ 'fast-forward' ] }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--progress">
				<ToggleControl
					label={ __( 'Progress Bar', 'ababil-player-pro' ) }
					help={ __( 'Shows a seekable progress bar.', 'ababil-player-pro' ) }
					onChange={ ( progress ) => {
						updateState( { progress } );
					} }
					checked={ state.progress }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--current-time">
				<ToggleControl
					label={ __( 'Current Time', 'ababil-player-pro' ) }
					help={ __( 'Shows the video timestamp.', 'ababil-player-pro' ) }
					onChange={ ( value ) => {
						updateState( { 'current-time': value } );
					} }
					checked={ state[ 'current-time' ] }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--volume">
				<ToggleControl
					label={ __( 'Volume', 'ababil-player-pro' ) }
					help={ __( 'Shows a volume bar.', 'ababil-player-pro' ) }
					onChange={ ( value ) => {
						updateState( { volume: value, mute: value } );
					} }
					checked={ state.volume }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--speed">
				<ToggleControl
					label={ __( 'Speed', 'ababil-player-pro' ) }
					help={ __( 'Shows playback speed controls.', 'ababil-player-pro' ) }
					onChange={ ( speed ) => {
						updateState( { speed } );
					} }
					checked={ state.speed }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--pip">
				<ToggleControl
					label={ __( 'Picture In Picture (HTML5 only)', 'ababil-player-pro' ) }
					help={ __(
						'Allows users to dock the player on their screen and watch when using other app on their computer.',
						'ababil-player-pro'
					) }
					onChange={ ( pip ) => {
						updateState( { pip } );
					} }
					checked={ state.pip }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--fullscreen">
				<ToggleControl
					label={ __( 'Fullscreen', 'ababil-player-pro' ) }
					help={ __(
						'Adds a button to allow the player to be fullscreen.',
						'ababil-player-pro'
					) }
					onChange={ ( fullscreen ) => {
						updateState( { fullscreen } );
					} }
					checked={ state.fullscreen }
				/>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--captions">
				<ToggleControl
					label={ __( 'Captions', 'ababil-player-pro' ) }
					help={ __(
						'Shows a dedicated caption toggle button.',
						'ababil-player-pro'
					) }
					onChange={ ( value ) => {
						updateState( { captions: value } );
					} }
					checked={ state.captions }
				/>
			</BaseControl>
		</div>
	);
}

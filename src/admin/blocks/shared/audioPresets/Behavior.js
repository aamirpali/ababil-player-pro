/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { ToggleControl, BaseControl, SelectControl } = wp.components;

/* eslint-disable camelcase -- save_player_position, show_time_elapsed, play_video_viewport, sticky_scroll and on_video_end are preset data-contract keys (REST payload / DB columns); renaming them breaks the saved preset shape. */
export default function ( { state, updateState, className } ) {
	return (
		<div className={ className }>
			<BaseControl>
				<h3>{ __( 'Behavior', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Save Play Position', 'ababil-player-pro' ) }
					help={ __(
						"Saves the user's play position so when they come back to the page they can continue the audio from where they left off.",
						'ababil-player-pro'
					) }
					onChange={ ( save_player_position ) => {
						updateState( { save_player_position } );
					} }
					checked={ state.save_player_position }
				/>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Show Time Elapsed', 'ababil-player-pro' ) }
					help={ __(
						'Show the time elapsed or the time remaining for the audio on the player. By default, the time remaining is shown.',
						'ababil-player-pro'
					) }
					onChange={ ( show_time_elapsed ) => {
						updateState( { show_time_elapsed } );
					} }
					checked={ state.show_time_elapsed }
				/>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Focus Mode', 'ababil-player-pro' ) }
					help={ __(
						'Play only when tab is visible and audio is in viewport.',
						'ababil-player-pro'
					) }
					onChange={ ( play_video_viewport ) => {
						updateState( { play_video_viewport } );
					} }
					checked={ state.play_video_viewport }
				/>
			</BaseControl>

			<BaseControl>
				<ToggleControl
					label={ __( 'Sticky On Scroll', 'ababil-player-pro' ) }
					help={ __(
						'Stick audios to the side of the screen when the page is scrolled and the audio is playing.',
						'ababil-player-pro'
					) }
					onChange={ ( sticky_scroll ) => {
						updateState( { sticky_scroll } );
					} }
					checked={ state.sticky_scroll }
				/>
			</BaseControl>

			<BaseControl>
				<SelectControl
					label={ __( 'On Audio End', 'ababil-player-pro' ) }
					value={ state.on_video_end }
					options={ [
						{
							value: 'select',
							label: __( 'Select', 'ababil-player-pro' ),
						},
						{
							value: 'loop',
							label: __( 'Loop', 'ababil-player-pro' ),
						},
						{
							value: 'go-to-start',
							label: __( 'Go to start', 'ababil-player-pro' ),
						},
					] }
					onChange={ ( on_video_end ) => {
						updateState( { on_video_end } );
					} }
				/>
			</BaseControl>
		</div>
	);
}
/* eslint-enable camelcase */

/* eslint-disable camelcase -- These identifiers (auto_hide, show_time_elapsed, save_player_position, etc.) are Ababil Player Pro preset field names stored in the DB and sent over REST; renaming them breaks the data contract. */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const {
	ToggleControl,
	BaseControl,
	HorizontalRule,
	__experimentalAlignmentMatrixControl: AlignmentMatrixControl,
	SelectControl,
} = wp.components;

export default function ( { state, updateState, className } ) {
	return (
		<div className={ className }>
			<BaseControl>
				<h3>{ __( 'Behavior', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Auto-Hide Controls', 'ababil-player-pro' ) }
					help={ __(
						'Hide video controls automatically after 2 seconds of no mouse movement.',
						'ababil-player-pro'
					) }
					onChange={ ( auto_hide ) => {
						updateState( { auto_hide } );
					} }
					checked={ state.auto_hide }
				/>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Show Time Elapsed', 'ababil-player-pro' ) }
					help={ __(
						'Show the time elapsed or the time remaining for the video on the player. By default, the time remaining is shown.',
						'ababil-player-pro'
					) }
					onChange={ ( show_time_elapsed ) => {
						updateState( { show_time_elapsed } );
					} }
					checked={ state.show_time_elapsed }
				/>
			</BaseControl>
			{ /* <BaseControl>
        <ToggleControl
          label={__("Reset On End", "ababil-player-pro")}
          help={__(
            "Reset the video to the beginning when it completes.",
            "ababil-player-pro"
          )}
          onChange={(reset_on_end) => {
            updateState({ reset_on_end });
          }}
          checked={state.reset_on_end}
        />
      </BaseControl> */ }
			<BaseControl>
				<ToggleControl
					label={ __( 'Save Play Position', 'ababil-player-pro' ) }
					help={ __(
						"Saves the user's play position so when they come back to the page they can continue the video from where they left off.",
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
					label={ __( 'Captions On By Default', 'ababil-player-pro' ) }
					help={ __(
						'Toggles if captions should be active by default.',
						'ababil-player-pro'
					) }
					onChange={ ( captions_enabled ) => {
						updateState( { captions_enabled } );
					} }
					checked={ state.captions_enabled }
				/>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Focus Mode', 'ababil-player-pro' ) }
					help={ __(
						'Play only when tab is visible and video is in viewport.',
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
						'Stick videos to the side of the screen when the page is scrolled and the video is playing.',
						'ababil-player-pro'
					) }
					onChange={ ( sticky_scroll ) => {
						updateState( { sticky_scroll } );
					} }
					checked={ state.sticky_scroll }
				/>
			</BaseControl>
			{ !! state.sticky_scroll && (
				<>
					{ /* eslint-disable-next-line @wordpress/no-base-control-with-label-without-id -- adding an id would change the rendered markup/label association; out of scope for this translation-only change. */ }
					<BaseControl
						label={ __(
							'Choose a position for your sticky player.',
							'ababil-player-pro'
						) }
					>
						<AlignmentMatrixControl
							value={ state.sticky_scroll_position }
							onChange={ ( sticky_scroll_position ) => {
								updateState( { sticky_scroll_position } );
							} }
						/>
					</BaseControl>
				</>
			) }
			<BaseControl>
				<SelectControl
					label={ __( 'On Video End', 'ababil-player-pro' ) }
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

			<HorizontalRule />
			<BaseControl />
			<BaseControl>
				<h3>{ __( 'Youtube', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Hide Youtube UI (Experimental)', 'ababil-player-pro' ) }
					help={ __(
						'Hides the Youtube logo and related videos.',
						'ababil-player-pro'
					) }
					onChange={ ( hide_youtube ) => {
						updateState( { hide_youtube } );
					} }
					checked={ state.hide_youtube }
				/>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Lazy Load Videos', 'ababil-player-pro' ) }
					help={ __(
						'Improves page loading performance by only loading the video when clicked.',
						'ababil-player-pro'
					) }
					onChange={ ( lazy_load_youtube ) => {
						updateState( { lazy_load_youtube } );
					} }
					checked={ state.lazy_load_youtube }
				/>
			</BaseControl>
		</div>
	);
}

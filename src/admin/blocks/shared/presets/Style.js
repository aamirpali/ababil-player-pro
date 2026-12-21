/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { ToggleControl, BaseControl, RangeControl, SelectControl, ColorPicker } =
	wp.components;
import './Style.scss';

export default function Style( { state, updateState, className } ) {
	return (
		<div className={ className }>
			<BaseControl>
				<h3>{ __( 'Style', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl>
				<ToggleControl
					label={ __( 'Hide Logo', 'ababil-player-pro' ) }
					help={ __( 'Hides the logo on this video.', 'ababil-player-pro' ) }
					onChange={ ( value ) => {
						updateState( { hide_logo: value } );
					} }
					checked={ state.hide_logo }
				/>
			</BaseControl>
			<BaseControl>
				<RangeControl
					label={ __( 'Round Corners', 'ababil-player-pro' ) }
					help={ __( 'Player border radius size.', 'ababil-player-pro' ) }
					value={ state?.border_radius || 0 }
					onChange={ ( value ) => updateState( { border_radius: value } ) }
					min={ 0 }
					max={ 25 }
					className="ababil-preset-style__range"
				/>
			</BaseControl>

			<BaseControl>
				<SelectControl
					label={ __( 'Caption Style', 'ababil-player-pro' ) }
					labelPosition="top"
					value={ state?.caption_style }
					options={ [
						{ label: __( 'Default', 'ababil-player-pro' ), value: 'default' },
						{ label: __( 'Full', 'ababil-player-pro' ), value: 'full' },
					] }
					onChange={ ( value ) => {
						updateState( { caption_style: value } );
					} }
				/>
			</BaseControl>
			<BaseControl>
				<BaseControl.VisualLabel>
					<p>{ __( 'Caption Background', 'ababil-player-pro' ) }</p>
				</BaseControl.VisualLabel>

				<ColorPicker
					color={ state?.caption_background || '#000000' }
					onChangeComplete={ ( value ) => {
						updateState( { caption_background: value.hex } );
					} }
					disableAlpha
				/>
			</BaseControl>
		</div>
	);
}

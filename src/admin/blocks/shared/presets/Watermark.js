/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

const { ToggleControl, BaseControl, RadioControl, Flex, RangeControl } =
	wp.components;

const { useEffect } = wp.element;

import DynamicText from '../overlays/components/DynamicText';

import ColorPopup from '../components/ColorPopup';

export default ( { state, updateState, className } ) => {
	const { watermark } = state;

	const defaults = {
		text: __( 'Enter your watermark text.', 'ababil-player-pro' ),
		position: 'top-right',
		color: '#fff',
		backgroundColor: '#333',
		opacity: 80,
	};
	useEffect( () => {
		Object.keys( defaults ).forEach( ( key ) => {
			if ( state?.watermark?.[ key ] === undefined ) {
				updateWatermarkState( {
					[ key ]: defaults[ key ],
				} );
			}
		} );
	}, [ state ] );

	const updateWatermarkState = ( updated ) => {
		updateState( {
			...state,
			watermark: {
				...watermark,
				...updated,
			},
		} );
	};

	return (
		<div className={ className }>
			<BaseControl>
				<h3>{ __( 'Dynamic Watermark Text', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--watermark">
				<ToggleControl
					label={ __( 'Enable', 'ababil-player-pro' ) }
					help={ __(
						'Add a simulated dynamic watermark over your video.',
						'ababil-player-pro'
					) }
					onChange={ ( enabled ) => {
						updateWatermarkState( {
							enabled,
						} );
					} }
					checked={ watermark?.enabled }
				/>
			</BaseControl>

			{ watermark?.enabled && (
				<div>
					<DynamicText
						text={ watermark?.text }
						update={ ( { text } ) => {
							updateWatermarkState( {
								text,
							} );
						} }
					/>

					<BaseControl className={ className }>
						<RadioControl
							label={ __( 'Position', 'ababil-player-pro' ) }
							options={ [
								{
									label: __( 'Top Right', 'ababil-player-pro' ),
									value: 'top-right',
								},
								{ label: __( 'Top Left', 'ababil-player-pro' ), value: 'top-left' },
								{
									label: __( 'Change Every 10 Seconds', 'ababil-player-pro' ),
									value: 'randomize',
								},
							] }
							selected={ watermark?.position || 'top-right' }
							onChange={ ( position ) =>
								updateWatermarkState( {
									position,
								} )
							}
						/>
					</BaseControl>

					<BaseControl className="ababil-player-pro__control-text-color">
						<Flex>
							<BaseControl.VisualLabel>
								{ __( 'Text Color', 'ababil-player-pro' ) }
							</BaseControl.VisualLabel>
							<ColorPopup
								color={ watermark?.color || '#fff' }
								setColor={ ( value ) =>
									updateWatermarkState( {
										color: value && value.hex,
									} )
								}
							/>
						</Flex>
					</BaseControl>

					<BaseControl className="ababil-player-pro__control-text-color">
						<Flex>
							<BaseControl.VisualLabel>
								{ __( 'Background Color', 'ababil-player-pro' ) }
							</BaseControl.VisualLabel>
							<ColorPopup
								color={ watermark?.backgroundColor || '#333' }
								setColor={ ( value ) =>
									updateWatermarkState( {
										backgroundColor: value && value.hex,
									} )
								}
							/>
						</Flex>
					</BaseControl>

					<BaseControl>
						<RangeControl
							label={ __( 'Opacity', 'ababil-player-pro' ) }
							help={ __(
								'Opacity percentage of the watermark.',
								'ababil-player-pro'
							) }
							value={ watermark?.opacity || 100 }
							onChange={ ( opacity ) => updateWatermarkState( { opacity } ) }
							min={ 0 }
							max={ 100 }
						/>
					</BaseControl>
				</div>
			) }
		</div>
	);
};

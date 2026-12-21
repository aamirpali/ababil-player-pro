/* eslint-disable camelcase -- `action_bar`, `percentage_start`, `button_type`, `button_count`, `button_text` and `button_radius` are block attribute / preset REST payload keys; renaming would break the saved data contract. */
/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const {
	ToggleControl,
	Flex,
	Button,
	BaseControl,
	RangeControl,
	TextControl,
	SelectControl,
	TextareaControl,
} = wp.components;

const { useEffect, useState } = wp.element;
const { useSelect } = wp.data;

import ColorPopup from '../components/ColorPopup';
import UrlSelect from '../components/UrlSelect';
import YoutubeChannelId from './parts/YoutubeChannelId';
import './ActionBar.scss';

export default function ActionBar( {
	state,
	updateState,
	className,
	value,
	setValue,
} ) {
	const { action_bar } = state;
	const [ editYoutube, setEditYoutube ] = useState( false );

	const branding = useSelect( ( select ) => {
		return select( 'ababil-player-pro/player' ).branding();
	} );
	const youtube = useSelect( ( select ) => {
		return select( 'ababil-player-pro/player' ).youtube();
	} );

	const updateActionBar = ( updated ) => {
		updateState( {
			...state,
			action_bar: {
				...action_bar,
				...updated,
			},
		} );
	};

	useEffect( () => {
		if ( ! action_bar?.text ) {
			updateActionBar( {
				text: 'Like this?',
			} );
		}
		if ( ! action_bar?.button_type ) {
			updateActionBar( {
				button_type: 'custom',
			} );
		}

		if ( ! action_bar?.button_text ) {
			updateActionBar( {
				button_text: 'Click Here',
			} );
		}
	}, [ state ] );

	const renderYoutubeChannelForm = () => {
		if ( action_bar?.button_type !== 'youtube' ) {
			return;
		}

		return editYoutube ? (
			<YoutubeChannelId
				onClose={ () => setEditYoutube( false ) }
				value={ value }
				setValue={ setValue }
			/>
		) : (
			<div>
				<Button
					isSecondary
					onClick={ ( e ) => {
						e.preventDefault();
						setEditYoutube( true );
					} }
				>
					{ youtube?.channel_id
						? __( 'Update Youtube Channel Id', 'ababil-player-pro' )
						: __( 'Add Youtube Channel Id', 'ababil-player-pro' ) }
				</Button>
				<br />
				<br />
				<br />
			</div>
		);
	};

	return (
		<div className={ className }>
			<BaseControl>
				<h3>{ __( 'Action Bar', 'ababil-player-pro' ) }</h3>
			</BaseControl>
			<BaseControl className="ababil-player-pro__control--large-play">
				<ToggleControl
					label={ __( 'Enable', 'ababil-player-pro' ) }
					help={ __(
						"Show an action bar below your player while it's playing.",
						'ababil-player-pro'
					) }
					onChange={ ( enabled ) => {
						updateActionBar( {
							enabled,
						} );
					} }
					checked={ action_bar?.enabled }
				/>
			</BaseControl>
			{ !! action_bar?.enabled && (
				<>
					<BaseControl className="ababil-player-pro__control--percentage-watched ababil-action-bar__range">
						<RangeControl
							label={ __( 'Display At (Percentage)', 'ababil-player-pro' ) }
							labelPosition="top"
							onChange={ ( percentage_start ) => {
								updateActionBar( {
									percentage_start,
								} );
							} }
							marks={ [
								{
									value: 0,
									label: __( 'Start', 'ababil-player-pro' ),
								},
								{
									value: 50,
									label: __( '50% Watched', 'ababil-player-pro' ),
								},
								{
									value: 100,
									label: __( 'End', 'ababil-player-pro' ),
								},
							] }
							shiftStep={ 5 }
							value={ action_bar?.percentage_start || 0 }
							className="ababil-action-bar__slider-fix"
						/>
					</BaseControl>

					<BaseControl className="ababil-player-pro__control--large-play">
						<TextareaControl
							label={ __( 'Text', 'ababil-player-pro' ) }
							help={ __( 'Action bar text.', 'ababil-player-pro' ) }
							value={ action_bar?.text }
							onChange={ ( text ) =>
								updateActionBar( {
									text,
								} )
							}
						/>
					</BaseControl>

					<BaseControl className="ababil-player-pro__control--large-play">
						<Flex>
							<BaseControl.VisualLabel>
								{ __( 'Action Bar Background', 'ababil-player-pro' ) }
							</BaseControl.VisualLabel>
							<ColorPopup
								color={ action_bar?.background_color || '#1d1d1d' }
								setColor={ ( backgroundColor ) =>
									updateActionBar( {
										background_color: backgroundColor && backgroundColor.hex,
									} )
								}
							/>
						</Flex>
					</BaseControl>

					<BaseControl>
						<h3>{ __( 'Button', 'ababil-player-pro' ) }</h3>
					</BaseControl>

					<BaseControl className="ababil-player-pro__control--button-type">
						<SelectControl
							label={ __( 'Button Type', 'ababil-player-pro' ) }
							value={ action_bar?.button_type }
							options={ [
								{
									value: 'custom',
									label: __( 'Custom', 'ababil-player-pro' ),
								},
								{
									value: 'youtube',
									label: __( 'YouTube Subscribe', 'ababil-player-pro' ),
								},
								{
									value: 'none',
									label: __( 'None', 'ababil-player-pro' ),
								},
							] }
							onChange={ ( button_type ) =>
								updateActionBar( {
									button_type,
								} )
							}
						/>
					</BaseControl>

					{ action_bar?.button_type === 'youtube' && youtube?.channel_id && (
						<ToggleControl
							label={ __( 'Show Count', 'ababil-player-pro' ) }
							help={ __( 'Show your follower count.', 'ababil-player-pro' ) }
							onChange={ ( button_count ) => {
								updateActionBar( {
									button_count,
								} );
							} }
							checked={ action_bar?.button_count }
						/>
					) }

					{ renderYoutubeChannelForm() }

					{ action_bar?.button_type === 'custom' && (
						<div>
							<BaseControl className="ababil-player-pro__control--button-text">
								<TextControl
									label={ __( 'Button Text', 'ababil-player-pro' ) }
									help={
										<p>{ __( 'Submit button text', 'ababil-player-pro' ) }</p>
									}
									value={ action_bar?.button_text }
									onChange={ ( button_text ) =>
										updateActionBar( { button_text } )
									}
								/>
							</BaseControl>
							<BaseControl className="ababil-player-pro__control--button-text">
								<BaseControl.VisualLabel>
									<p> { __( 'Button Link', 'ababil-player-pro' ) }</p>
								</BaseControl.VisualLabel>
								<UrlSelect
									setSettings={ ( val ) => {
										updateActionBar( {
											button_link: val,
										} );
									} }
									settings={ action_bar?.button_link || {} }
								/>
							</BaseControl>
							<BaseControl className="ababil-player-pro__control--button-radius">
								<RangeControl
									label={ __( 'Round Corners', 'ababil-player-pro' ) }
									help={ __( 'Border radius of the button', 'ababil-player-pro' ) }
									value={ action_bar?.button_radius || 0 }
									onChange={ ( button_radius ) =>
										updateActionBar( { button_radius } )
									}
									min={ 0 }
									max={ 25 }
								/>
							</BaseControl>
							<BaseControl className="ababil-player-pro__control--button-color">
								<Flex>
									<BaseControl.VisualLabel>
										{ __( 'Button Color', 'ababil-player-pro' ) }
									</BaseControl.VisualLabel>
									<ColorPopup
										color={ action_bar?.button_color || branding?.color }
										setColor={ ( buttonColor ) =>
											updateActionBar( {
												button_color: buttonColor && buttonColor.hex,
											} )
										}
									/>
								</Flex>
							</BaseControl>
							<BaseControl className="ababil-player-pro__control--button-text-color">
								<Flex>
									<BaseControl.VisualLabel>
										{ __( 'Button Text Color', 'ababil-player-pro' ) }
									</BaseControl.VisualLabel>
									<ColorPopup
										color={ action_bar?.button_text_color || '#ffffff' }
										setColor={ ( buttonTextColor ) =>
											updateActionBar( {
												button_text_color:
													buttonTextColor && buttonTextColor.hex,
											} )
										}
									/>
								</Flex>
							</BaseControl>
						</div>
					) }
				</>
			) }
		</div>
	);
}

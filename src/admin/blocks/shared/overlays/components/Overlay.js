import { __ } from '@wordpress/i18n';
const {
	Flex,
	FlexItem,
	TextControl,
	Button,
	BaseControl,
	RadioControl,
	RangeControl,
} = wp.components;
const { useRef, useEffect } = wp.element;
import './Overlay.scss';

import { sanitizeTime, timeToSeconds, secondsToTime } from '../../../util';
import UrlSelect from '../../components/UrlSelect';
import DynamicText from './DynamicText';
import ColorPopup from '../../components/ColorPopup';

const { useState } = wp.element;

const Overlay = ( {
	overlayIndex,
	update,
	remove,
	className,
	startTime,
	endTime,
	text,
	link,
	position,
	color,
	backgroundColor,
	opacity,
	updateCurrentTime,
} ) => {
	const [ draftStartTime, setDraftStartTime ] = useState( startTime );
	const [ draftEndTime, setDraftEndTime ] = useState( endTime );
	const [ draftPosition, setDraftPosition ] = useState( position );
	const startControl = useRef();

	useEffect( () => {
		if ( timeToSeconds( startTime ) >= timeToSeconds( endTime ) ) {
			let nextEndTime = sanitizeTime( startTime );
			const seconds = timeToSeconds( nextEndTime ) + 1;
			nextEndTime = sanitizeTime( secondsToTime( seconds ) );
			update( { endTime: nextEndTime } );
			setDraftEndTime( nextEndTime );
		}
	}, [ startTime, endTime ] );

	const updateStartTime = () => {
		const nextStartTime = sanitizeTime( draftStartTime );
		update( { startTime: nextStartTime } );
		setDraftStartTime( nextStartTime );
		updateCurrentTime( nextStartTime );
	};

	const updateEndTime = () => {
		const nextEndTime = sanitizeTime( draftEndTime );
		update( { endTime: nextEndTime } );
		setDraftEndTime( nextEndTime );
	};

	return (
		<div className="ababil-overlay">
			<Flex align="center" className={ className }>
				<FlexItem>
					<TextControl
						ref={ startControl }
						id={ `start-time-${ overlayIndex }` }
						label={ __( 'Start Time', 'ababil-player-pro' ) }
						className="ababil-player-pro__overlay--start-time"
						value={ draftStartTime }
						onChange={ ( value ) => setDraftStartTime( value ) }
						onBlur={ updateStartTime }
						onFocus={ updateStartTime }
						autoComplete="off"
						placeholder="0:00"
					/>
				</FlexItem>

				<FlexItem>
					<TextControl
						label={ __( 'End Time', 'ababil-player-pro' ) }
						className="ababil-player-pro__overlay--end-time"
						value={ draftEndTime }
						onChange={ setDraftEndTime }
						onBlur={ updateEndTime }
						autoComplete="off"
						placeholder="0:00"
					/>
				</FlexItem>
			</Flex>

			<DynamicText
				text={ text }
				update={ update }
				onFocus={ () => {
					updateCurrentTime( sanitizeTime( draftStartTime ) );
				} }
			/>

			<BaseControl style={ { width: '100%' } }>
				<BaseControl.VisualLabel>
					<p> { __( 'Link', 'ababil-player-pro' ) }</p>
				</BaseControl.VisualLabel>
				<UrlSelect
					onFocus={ () => {
						updateCurrentTime( sanitizeTime( draftStartTime ) );
					} }
					setSettings={ ( value ) => update( { link: value } ) }
					settings={ link || {} }
				/>
			</BaseControl>

			<BaseControl className={ className }>
				<RadioControl
					label={ __( 'Position', 'ababil-player-pro' ) }
					options={ [
						{ label: __( 'Top Right', 'ababil-player-pro' ), value: 'top-right' },
						{ label: __( 'Top Left', 'ababil-player-pro' ), value: 'top-left' },
					] }
					selected={ draftPosition || 'right' }
					onFocus={ () => {
						updateCurrentTime( sanitizeTime( draftStartTime ) );
					} }
					onChange={ ( value ) => {
						update( { position: value } );
						setDraftPosition( value );
						updateCurrentTime( sanitizeTime( draftStartTime ) );
					} }
				/>
			</BaseControl>

			<BaseControl className="ababil-player-pro__control--overlay-text-color">
				<Flex>
					<BaseControl.VisualLabel>
						{ __( 'Text Color', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<ColorPopup
						onFocus={ () => {
							updateCurrentTime( sanitizeTime( draftStartTime ) );
						} }
						color={ color }
						setColor={ ( value ) => {
							update( {
								color: value && value.hex,
							} );
						} }
					/>
				</Flex>
			</BaseControl>

			<BaseControl className="ababil-player-pro__control--overlay-background-color">
				<Flex>
					<BaseControl.VisualLabel>
						{ __( 'Background Color', 'ababil-player-pro' ) }
					</BaseControl.VisualLabel>
					<ColorPopup
						onFocus={ () => {
							updateCurrentTime( sanitizeTime( draftStartTime ) );
						} }
						color={ backgroundColor }
						setColor={ ( value ) => {
							update( {
								backgroundColor: value && value.hex,
							} );
						} }
					/>
				</Flex>
			</BaseControl>

			<BaseControl>
				<RangeControl
					label={ __( 'Opacity', 'ababil-player-pro' ) }
					help={ __( 'Opacity percentage of the overlay.', 'ababil-player-pro' ) }
					value={ opacity }
					onChange={ ( value ) => update( { opacity: value } ) }
					min={ 0 }
					max={ 100 }
				/>
			</BaseControl>

			{ remove && (
				<BaseControl className={ className }>
					<Flex justify="flex-end">
						<Button isDestructive isSmall onClick={ remove }>
							{ __( 'Remove Overlay', 'ababil-player-pro' ) }
						</Button>
					</Flex>
				</BaseControl>
			) }

			<hr />
		</div>
	);
};

export default Overlay;

const { ColorPicker, ColorIndicator, Popover, Button } = wp.components;
const { useState, useEffect } = wp.element;
import { __ } from '@wordpress/i18n';
import './ColorPopup.scss';

export default ( { color, setColor, onFocus } ) => {
	const [ open, setOpen ] = useState( false );
	const [ original, setOriginal ] = useState( color );

	useEffect( () => {
		if ( open && color ) {
			setOriginal( color );
		}
	}, [ open ] );

	return (
		<span>
			<ColorIndicator
				className="ababil-color-popup__indicator"
				colorValue={ color }
				onClick={ () => {
					setOpen( ! open );
					if ( onFocus ) {
						onFocus();
					}
				} }
			/>
			{ !! open && (
				<Popover
					position="bottom left"
					focusOnMount
					onFocusOutside={ () => {
						setOpen( false );
					} }
					className="ababil-color-popup__picker"
				>
					<ColorPicker
						color={ color || '' }
						onChangeComplete={ ( value ) => value?.hex && setColor( value ) }
						disableAlpha
					/>
					<div className="ababil-color-popup__actions">
						<Button
							className="ababil-color-popup__button"
							isTertiary
							onClick={ () => {
								setColor( { hex: null } );
								setOpen( false );
							} }
						>
							{ __( 'Reset', 'ababil-player-pro' ) }
						</Button>
						<div className="ababil-color-popup__footer">
							<Button
								className="ababil-color-popup__button"
								isTertiary
								onClick={ () => {
									setColor( { hex: original } );
									setOpen( false );
								} }
							>
								{ __( 'Cancel', 'ababil-player-pro' ) }
							</Button>
							<Button isPrimary onClick={ () => setOpen( false ) }>
								{ __( 'Apply', 'ababil-player-pro' ) }
							</Button>
						</div>
					</div>
				</Popover>
			) }
		</span>
	);
};

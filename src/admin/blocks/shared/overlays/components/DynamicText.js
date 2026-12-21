import { __ } from '@wordpress/i18n';
const { TextareaControl } = wp.components;
const { useState } = wp.element;

export default ( { text, update, onFocus } ) => {
	const [ more, setMore ] = useState( false );

	return (
		<div style={ { display: 'block', width: '100%' } }>
			<TextareaControl
				label="Text"
				help={
					<span>
						{ __( 'This field accepts', 'ababil-player-pro' ) }{ ' ' }
						{ /* eslint-disable-next-line jsx-a11y/anchor-is-valid -- Existing markup: this anchor toggles inline help. Converting it to a button changes markup and keyboard behaviour, out of scope for this PR. */ }
						<a
							href="#"
							onClick={ ( e ) => {
								setMore( ! more );
								e.preventDefault();
							} }
						>
							{ __( 'Dynamic Data', 'ababil-player-pro' ) }
						</a>
						{ !! more && (
							<div style={ { marginTop: '20px' } }>
								{ __(
									'This field will also accept dynamic values that we will replace with dynamic content: {user.user_login}, {user.user_nicename}, {user.user_email}, {user.user_url},{user.user_registered}, {user.display_name}, {site.url}, {site.name}, {ip_address}',
									'ababil-player-pro'
								) }
							</div>
						) }
					</span>
				}
				className={ 'ababil-player-pro__overlay--text' }
				placeholder={ __( 'Enter some text.', 'ababil-player-pro' ) }
				value={ text || '' }
				onChange={ ( value ) => update( { text: value } ) }
				autoComplete="off"
				onFocus={ onFocus }
			/>
		</div>
	);
};

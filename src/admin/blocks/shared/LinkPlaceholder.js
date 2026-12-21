const { Button, Placeholder, TextControl, Flex, FlexItem, FlexBlock } =
	wp.components;
const { useState } = wp.element;
import { __ } from '@wordpress/i18n';

export default function ( {
	attributes,
	icon,
	onSelectURL,
	label,
	instructions,
	placeholder,
} ) {
	const { src } = attributes;
	const [ state, setState ] = useState( { src } );
	return (
		<Placeholder
			icon={ icon }
			label={ label || __( 'Ababil Embedded Video', 'ababil-player-pro' ) }
			instructions={ instructions || __( 'Enter video URL', 'ababil-player-pro' ) }
		>
			<form
				onSubmit={ ( e ) => {
					e.preventDefault();
					onSelectURL( state.url );
				} }
			>
				<Flex
					align="flex-end"
					gap={ 2 }
					style={ { width: '100%', maxWidth: '400px' } }
				>
					<FlexBlock>
						<TextControl
							type="url"
							className={ 'ababil-link-placeholder-input' }
							placeholder={
								placeholder || __( 'Youtube URL', 'ababil-player-pro' )
							}
							value={ state.url }
							onChange={ ( url ) => setState( { url } ) }
							__nextHasNoMarginBottom
						/>
					</FlexBlock>
					<FlexItem>
						<Button isPrimary type="submit">
							{ __( 'Add Video', 'ababil-player-pro' ) }
						</Button>
					</FlexItem>
				</Flex>
			</form>
		</Placeholder>
	);
}

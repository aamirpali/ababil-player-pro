/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { SelectControl, TextControl, Notice } = wp.components;
const { useEffect, useState } = wp.element;
import LoadSelect from '../../components/LoadSelect';

export default ( { options, updateEmailState } ) => {
	const [ fetching, setFetching ] = useState( false );
	const [ lists, setLists ] = useState( [
		{ value: null, label: __( 'Choose an audience', 'ababil-player-pro' ) },
	] );
	const [ error, setError ] = useState( '' );

	const fetchLists = async () => {
		setFetching( true );
		try {
			const fetched = await wp.apiFetch( {
				path: 'ababil-player-pro/v1/mailchimp/lists',
			} );

			let listOptions = lists;
			( fetched || [] ).forEach( ( list ) => {
				listOptions = [
					...listOptions,
					...[
						{
							value: list.id,
							label: list.name,
						},
					],
				];
			} );
			setLists( listOptions );
		} catch ( e ) {
			if ( e?.message ) {
				setError( e.message );
			}
		} finally {
			setFetching( false );
		}
	};

	useEffect( () => {
		fetchLists();
	}, [] );

	if ( fetching ) {
		return (
			<div>
				<LoadSelect />
				<LoadSelect />
			</div>
		);
	}

	if ( error ) {
		return (
			<Notice className="ababil-notice" status="error" isDismissible={ false }>
				{ error }
			</Notice>
		);
	}

	return (
		<div>
			<SelectControl
				label={ __( 'Choose an audience', 'ababil-player-pro' ) }
				value={ options?.provider_list }
				options={ lists }
				onChange={ ( value ) => updateEmailState( { provider_list: value } ) }
			/>
			<TextControl
				label={ __( 'Tag', 'ababil-player-pro' ) }
				help={
					<p>
						{ __(
							'Give this contact an optional tag when they are added to the list.',
							'ababil-player-pro'
						) }
					</p>
				}
				value={ options?.provider_tag }
				onChange={ ( value ) => updateEmailState( { provider_tag: value } ) }
			/>
		</div>
	);
};

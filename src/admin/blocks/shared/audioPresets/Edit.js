/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const {
	TextControl,
	BaseControl,
	Icon,
	Notice,
	Button,
	Flex,
	FlexItem,
	SelectControl,
	FlexBlock,
	Modal,
} = wp.components;
const { useState, useEffect } = wp.element;
const { useSelect, dispatch } = wp.data;

import { snackbarNotice } from '@/admin/blocks/util';
import Menu from '@/admin/ui/Menu';
import './Edit.scss';
import Preview from './Preview';
import Behavior from './Behavior';
import Controls from './Controls';
import Style from './Style';
import ActionBar from '../presets/ActionBar';
import CTA from '../presets/CTA';
import Email from '../presets/Email';

function EditPlayerPreset( {
	type = 'new',
	closeModal,
	addPreset,
	onSave,
	updatePreset,
	name = '',
	attributes,
	preset = {
		'play-large': true,
		rewind: true,
		play: true,
		'fast-forward': true,
		progress: true,
		'current-time': true,
		mute: true,
		volume: true,
		speed: false,
		pip: false,
		// behavior
		save_player_position: false,
		reset_on_end: false,
		sticky_scroll: false,
		// style
		hide_logo: false,
		border_radius: 0,
		skin: 'default',
		background_color: '',
		control_color: '',

		// features
		cta: {},
		email_collection: {},
		action_bar: {},
	},
} ) {
	const [ loading, setLoading ] = useState( false );
	const [ error, setError ] = useState( '' );
	const [ menu, setMenu ] = useState( '' );
	const [ thisName, setThisName ] = useState( name );
	const [ state, setState ] = useState( preset );
	const branding = useSelect( ( select ) => {
		return select( 'ababil-player-pro/player' ).branding();
	} );

	const [ value, setValue ] = useState( '' );

	const genericError = {
		message: __(
			'The preset could not be saved. Please reload the page and try again.',
			'ababil-player-pro'
		),
	};

	//you tube feature
	const youtube = useSelect( ( select ) => {
		return select( 'ababil-player-pro/player' ).youtube();
	} );

	useEffect( () => {
		setValue( youtube.channel_id );
	}, [ youtube?.channel_id ] );

	// update state
	const updateState = ( updated = {} ) => {
		setState( { ...state, ...updated } );
	};

	const putPreset = async () => {
		setLoading( true );
		try {
			const data = {
				...state,
				...{ name: thisName },
			};
			const saved = await wp.apiFetch( {
				method: 'POST',
				url: wp.url.addQueryArgs(
					`${ ababilPlayer.root }${ ababilPlayer.ababilVersionString }audio-preset/${ preset.id }`,
					{ _method: 'PUT' }
				),
				data,
			} );

			if ( ! saved ) {
				throw genericError;
			}

			// update or create here
			updatePreset( saved );
			closeModal();
			if ( onSave ) {
				onSave( saved );
			}
			snackbarNotice( { message: __( 'Preset updated!', 'ababil-player-pro' ) } );
		} catch ( e ) {
			setError( e?.message ? e.message : genericError );
		} finally {
			setLoading( false );
		}

		// youtube id save
		dispatch( 'ababil-player-pro/player' ).updateYoutube( { channel_id: value } );

		const data = {
			...youtube,
			...{ channel_id: value },
		};

		try {
			const response = await wp.apiFetch( {
				path: 'wp/v2/settings',
				method: 'POST',
				data: {
					ababil_player_pro_youtube: data,
				},
			} );
			if ( response?.ababil_player_pro_youtube ) {
				dispatch( 'ababil-player-pro/player' ).setYoutube(
					response?.ababil_player_pro_youtube
				);
			}
		} catch ( e ) {
			// eslint-disable-next-line no-console -- only error reporting on this settings-save path; removing it would silently swallow the failure.
			console.log( e );
		}
	};

	const createPreset = async () => {
		setLoading( true );
		try {
			const saved = await wp.apiFetch( {
				method: 'POST',
				url:
					ababilPlayer.root + ababilPlayer.ababilVersionString + 'audio-preset',
				data: {
					...{ name: thisName },
					...state,
				},
			} );
			if ( ! saved ) {
				throw genericError;
			}

			// update or create here
			addPreset( saved );
			closeModal();
			if ( onSave ) {
				onSave( saved );
			}
			snackbarNotice( { message: __( 'Preset created!', 'ababil-player-pro' ) } );
		} catch ( e ) {
			setError( e?.message ? e.message : genericError );
		} finally {
			setLoading( false );
		}
	};

	// validate and save
	const save = () => {
		if ( ! thisName ) {
			setError(
				__( 'You must enter a name for the preset.', 'ababil-player-pro' )
			);
			return;
		}
		return type === 'edit' ? putPreset() : createPreset();
	};

	const tabs = [
		{
			name: 'controls',
			title: __( 'Controls', 'ababil-player-pro' ),
			icon: <Icon icon="admin-settings" />,
			component: <Controls updateState={ updateState } state={ state } />,
		},
		{
			name: 'behavior',
			title: __( 'Behavior', 'ababil-player-pro' ),
			icon: <Icon icon="admin-generic" />,
			component: <Behavior updateState={ updateState } state={ state } />,
		},
		{
			name: 'style',
			title: __( 'Style', 'ababil-player-pro' ),
			icon: <Icon icon="admin-customizer" />,
			component: <Style updateState={ updateState } state={ state } />,
		},
		{
			name: 'email',
			title: __( 'Email Capture', 'ababil-player-pro' ),
			icon: <Icon icon="email" />,
			component: <Email updateState={ updateState } state={ state } />,
		},
		{
			name: 'cta',
			title: __( 'Call To Action', 'ababil-player-pro' ),
			icon: <Icon icon="megaphone" />,
			component: <CTA updateState={ updateState } state={ state } />,
		},
		{
			name: 'action_bar',
			title: __( 'Action Bar', 'ababil-player-pro' ),
			icon: <Icon icon="cover-image" />,
			component: (
				<ActionBar
					updateState={ updateState }
					state={ state }
					value={ value }
					setValue={ setValue }
				/>
			),
		},
	];

	return (
		<Modal
			title={
				type === 'edit'
					? __( 'Edit A Audio Preset', 'ababil-player-pro' )
					: __( 'Create A New Audio Preset', 'ababil-player-pro' )
			}
			onRequestClose={ closeModal }
			className="ababil-player-pro__modal-presets"
			overlayClassName="ababil-player-pro__modal-presets-overlay"
		>
			<div className="ababil-player-pro__preset-options" data-cy="preset-modal">
				<TextControl
					value={ thisName }
					hideLabelFromVision={ true }
					label={ __( 'Preset Name', 'ababil-player-pro' ) }
					onChange={ ( newName ) => setThisName( newName ) }
					placeholder={ __( 'Enter a preset name...', 'ababil-player-pro' ) }
					className="ababil-player-pro__modal--style-name"
					// eslint-disable-next-line jsx-a11y/no-autofocus -- pre-existing focus behaviour for this modal; removing it changes focus management, out of scope for this translation PR.
					autoFocus
				/>

				<Flex align="stretch" className="ababil-player-pro__style-preview-area">
					<FlexItem className="ababil-player-pro__style-sidebar">
						<div>
							<Menu
								items={ tabs }
								title={ __( 'Customize', 'ababil-player-pro' ) }
								onSelect={ setMenu }
							>
								{ ( item ) => item.component }
							</Menu>
						</div>
					</FlexItem>
					<FlexBlock className="ababil-player-pro__style-preview-panel">
						<div
							style={ {
								position: 'absolute',
								top: 0,
								left: 0,
								padding: '20px',
							} }
						>
							<SelectControl
								label={ __( 'Skin', 'ababil-player-pro' ) }
								labelPosition="side"
								value={ state?.skin }
								hideLabelFromVision={ true }
								options={ [
									{ label: __( 'Basic', 'ababil-player-pro' ), value: 'default' },
									{ label: __( 'Stacked', 'ababil-player-pro' ), value: 'stacked' },
								] }
								onChange={ ( skin ) => {
									updateState( { skin } );
								} }
							/>
						</div>
						{ /*
        Disable the audio tag so the user clicking on it won't play the
        audio when the controls are enabled.
				*/ }

						<Preview
							poster={ attributes.poster }
							src={ attributes.src }
							state={ state }
							branding={ branding }
							menu={ menu }
							mediaTitle={ attributes.title }
						/>
					</FlexBlock>
				</Flex>

				<br />

				{ error && (
					<BaseControl>
						<Notice
							className="ababil-player-pro__modal--error-notice"
							status="error"
							isDismissible={ false }
							style={ { margin: 0 } }
						>
							{ error.replace( /(<([^>]+)>)/gi, '' ) }
						</Notice>
					</BaseControl>
				) }
				<div className="ababil-audio-presets-edit__footer">
					<div className="ababil-audio-presets-edit__meta">
						Preset ID: { preset.id }
					</div>
					<div>
						<Button
							isTertiary
							onClick={ closeModal }
							style={ { margin: '0 6px' } }
						>
							{ __( 'Cancel', 'ababil-player-pro' ) }
						</Button>
						<Button
							isPrimary
							isBusy={ loading }
							disabled={ loading }
							onClick={ save }
							data-cy="submit-preset"
						>
							{ type === 'edit'
								? __( 'Update Preset', 'ababil-player-pro' )
								: __( 'Create Preset', 'ababil-player-pro' ) }
						</Button>
					</div>
				</div>
			</div>
		</Modal>
	);
}
export default EditPlayerPreset;

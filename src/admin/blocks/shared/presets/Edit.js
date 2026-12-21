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

// eslint-disable-next-line import/no-unresolved
import { snackbarNotice } from '@/admin/blocks/util';
// eslint-disable-next-line import/no-unresolved
import Menu from '@/admin/ui/Menu';
import './Edit.scss';
import Preview from '../Preview';
import ActionBar from './ActionBar';
import Behavior from './Behavior';
import Controls from './Controls';
import Watermark from './Watermark';
import Search from './Search';
import CTA from './CTA';
import Email from './Email';
import Style from './Style';

function EditPlayerPreset( {
	type = 'new',
	closeModal,
	addPreset,
	onSave,
	updatePreset,
	name = '',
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
		fullscreen: true,
		captions: false,
		// behavior
		save_player_position: false,
		reset_on_end: false,
		auto_hide: true,
		show_time_elapsed: false,
		sticky_scroll: false,
		// style
		hide_logo: false,
		border_radius: 0,
		skin: 'modern',
		caption_style: 'default',
		caption_background: '#000000',
		// youtube
		hide_youtube: false,
		lazy_load_youtube: false,

		// features
		cta: {},
		email_collection: {},
		action_bar: {},

		// search
		enabled: false,
		minMatchCharLength: 1,
		threshold: 0.3,
		placeholder: 'search',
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
					`${ window.ababilPlayer.root }${ window.ababilPlayer.ababilVersionString }preset/${ preset.id }`,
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
			// eslint-disable-next-line no-console
			console.log( e );
		}
	};

	const createPreset = async () => {
		setLoading( true );
		try {
			const saved = await wp.apiFetch( {
				method: 'POST',
				url:
					window.ababilPlayer.root +
					window.ababilPlayer.ababilVersionString +
					'preset',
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
		{
			name: 'watermark',
			title: __( 'Dynamic Watermark', 'ababil-player-pro' ),
			icon: <Icon icon="lock" />,
			component: <Watermark updateState={ updateState } state={ state } />,
		},
		{
			name: 'search',
			title: __( 'Searchable Captions', 'ababil-player-pro' ),
			icon: <Icon icon="search" />,
			component: <Search updateState={ updateState } state={ state } />,
		},
		// {
		//   name: "cta",
		//   title: __("Call to Action", "ababil-player-pro"),
		//   icon: <Icon icon="megaphone" />,
		// },
	];

	return (
		<Modal
			title={
				type === 'edit'
					? __( 'Edit A Video Preset', 'ababil-player-pro' )
					: __( 'Create A New Video Preset', 'ababil-player-pro' )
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
					/* eslint-disable @wordpress/i18n-ellipsis */
					placeholder={ __( 'Enter a preset name...', 'ababil-player-pro' ) }
					/* eslint-enable @wordpress/i18n-ellipsis */
					className="ababil-player-pro__modal--style-name"
					/* eslint-disable jsx-a11y/no-autofocus */
					autoFocus
					/* eslint-enable jsx-a11y/no-autofocus */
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
								options={ [
									{ label: __( 'Modern', 'ababil-player-pro' ), value: 'modern' },
									{
										label: __( 'Business', 'ababil-player-pro' ),
										value: 'business',
									},
									{ label: __( 'Stacked', 'ababil-player-pro' ), value: 'stacked' },
									{ label: __( 'Basic', 'ababil-player-pro' ), value: 'default' },
									{
										label: __( 'Floating Pill', 'ababil-player-pro' ),
										value: 'floating-pill',
									},
								] }
								onChange={ ( skin ) => {
									updateState( { skin } );
								} }
							/>
						</div>
						{ /*
        Disable the video tag so the user clicking on it won't play the
        video when the controls are enabled.
				*/ }

						<Preview
							poster="https://source.unsplash.com/daily"
							state={ state }
							branding={ branding }
							menu={ menu }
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
				<div className="ababil-presets-edit__footer">
					<div className="ababil-presets-edit__meta">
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

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { withNotices, BaseControl, Spinner, Button } = wp.components;
const { useState } = wp.element;
const { useSelect, dispatch } = wp.data;

import ProBadge from '@/admin/blocks/shared/components/ProBadge';
import EditPreset from './Edit';
import Preset from './Preset';
import './index.scss';

function PlayerPresets( { attributes, setAttributes } ) {
	// modal
	const [ modal, setModal ] = useState( false );
	const openModal = ( type ) => setModal( type );
	const closeModal = () => setModal( false );
	const [ presetData, setPresetData ] = useState( null );
	const [ name, setName ] = useState( null );

	// preset data
	// preset data
	const { presets, loading } = useSelect( ( select ) => {
		return {
			presets: select( 'ababil-player-pro/player' ).getAudioPresets(),
			loading: select( 'ababil-player-pro/player' ).isResolving(
				'getAudioPresets'
			),
		};
	} );

	// preset actions
	const addPreset = ( preset ) => {
		dispatch( 'ababil-player-pro/player' ).addAudioPreset( preset );
	};
	const updatePreset = ( preset ) => {
		dispatch( 'ababil-player-pro/player' ).updateAudioPreset( preset );
	};
	const removePreset = ( preset ) => {
		dispatch( 'ababil-player-pro/player' ).removeAudioPreset( preset );
	};

	// set this preset id
	const setPreset = ( preset ) => {
		setAttributes( { preset: preset.id } );
	};

	if ( loading ) {
		return (
			<div className="ababil-settings__loading">
				<Spinner />
			</div>
		);
	}

	return (
		<>
			{ presets.length ? (
				<p>
					{ __(
						'Select a audio configuration preset, or add your own.',
						'ababil-player-pro'
					) }
				</p>
			) : (
				''
			) }

			<BaseControl>
				<div className="ababil-audio-preset-wrap">
					{ ( presets || [] ).length
						? presets.map( ( preset, i ) => {
								return (
									<Preset
										setPreset={ setPreset }
										index={ i }
										isActive={ attributes?.preset === preset.id }
										preset={ preset }
										key={ preset.id }
										onEdit={ () => {
											setName( preset.name );
											setPresetData( preset );
											setModal( 'edit' );
										} }
										remove={ removePreset }
									/>
								);
						  } )
						: __(
								"No style presets. You can create a new style by clicking 'Add New Style'.",
								'ababil-player-pro'
						  ) }
				</div>
			</BaseControl>
			<BaseControl>
				<Button
					isPrimary
					data-cy="add-new-preset"
					onClick={ () => {
						if ( ! ababilPlayer?.isPremium ) {
							dispatch( 'ababil-player-pro/player' ).setProModal( true );
							return;
						}
						openModal( 'new' );
					} }
				>
					{ __( 'Add New Preset', 'ababil-player-pro' ) }
				</Button>
				{ ! ababilPlayer?.isPremium && <ProBadge /> }
			</BaseControl>
			{ modal === 'new' && (
				<EditPreset
					closeModal={ closeModal }
					addPreset={ addPreset }
					type="new"
					onSave={ setPreset }
					attributes={ attributes }
				/>
			) }
			{ modal === 'edit' && (
				<EditPreset
					closeModal={ closeModal }
					addPreset={ addPreset }
					updatePreset={ updatePreset }
					type="edit"
					preset={ presetData }
					name={ name }
					attributes={ attributes }
				/>
			) }
		</>
	);
}

export default withNotices( PlayerPresets );

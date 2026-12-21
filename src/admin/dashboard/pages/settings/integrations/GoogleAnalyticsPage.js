import { __ } from '@wordpress/i18n';
import { Container, Switch, Label, Input } from '@bsf/force-ui';
import SettingsPageShell from '../shared/SettingsPageShell';
import SectionCard from '../shared/SectionCard';
import ProGate from '../shared/ProGate';
import useSimpleSettingsPage from '../../../hooks/useSimpleSettingsPage';
import { OPTION_KEYS } from '../config';

const DEFAULTS = {
	enable: false,
	use_existing_tag: false,
	measurement_id: '',
};

const isPremium = window.ababilPlayer?.isPremium ?? false;

const GoogleAnalyticsPage = ( { registerActivePage } ) => {
	const { data, update, handleSave, isDirty, isSaving, isLoading } =
		useSimpleSettingsPage(
			OPTION_KEYS.googleAnalytics,
			DEFAULTS,
			registerActivePage
		);

	return (
		<SettingsPageShell
			title={ __( 'Google Analytics', 'ababil-player-pro' ) }
			isDirty={ isDirty }
			isSaving={ isSaving }
			isLoading={ isLoading }
			onSave={ handleSave }
		>
			<SectionCard>
				<ProGate
					enabled={ isPremium }
					title={ __( 'Google Analytics', 'ababil-player-pro' ) }
					description={ __(
						'Send media events directly to your Google Analytics account.',
						'ababil-player-pro'
					) }
				>
					<Container direction="column" className="gap-4">
						<Switch
							size="md"
							value={ !! data.enable }
							onChange={ ( val ) => update( { enable: val } ) }
							label={ {
								heading: __( 'Enable', 'ababil-player-pro' ),
								description: __(
									'Send analytics events to your Google Analytics account.',
									'ababil-player-pro'
								),
							} }
						/>

						{ data.enable && (
							<>
								<Switch
									size="md"
									value={ !! data.use_existing_tag }
									onChange={ ( val ) => update( { use_existing_tag: val } ) }
									label={ {
										heading: __( 'Use existing on-page tag?', 'ababil-player-pro' ),
										description: __(
											"Should we use an existing Google Analytics (v4) tag? If not, we'll output one for you.",
											'ababil-player-pro'
										),
									} }
								/>

								<Container.Item className="flex flex-col gap-2">
									<Label size="sm">
										{ __( 'Measurement ID', 'ababil-player-pro' ) }
									</Label>
									<Input
										size="md"
										value={ data.measurement_id || '' }
										onChange={ ( val ) => update( { measurement_id: val } ) }
										placeholder="G-XXXXXXXXXX"
									/>
									<Label size="xs" variant="help">
										{ __(
											'Enter a Google Analytics Measurement ID, which can be found on your analytics admin page.',
											'ababil-player-pro'
										) }
									</Label>
								</Container.Item>
							</>
						) }
					</Container>
				</ProGate>
			</SectionCard>
		</SettingsPageShell>
	);
};

export default GoogleAnalyticsPage;

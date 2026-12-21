import { Button, Text, Title, Container } from '@bsf/force-ui';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import useCompleteOnboarding from '../../hooks/useCompleteOnboarding';

import { __ } from '@wordpress/i18n';

const TIPS = [
	__(
		'Use presets to keep a consistent player style across your site',
		'ababil-player-pro'
	),
	__(
		'Add captions and chapters to improve accessibility and engagement',
		'ababil-player-pro'
	),
	__(
		'Enable lazy loading in Settings → Performance for faster page loads',
		'ababil-player-pro'
	),
	__(
		'Check the Analytics tab to track how your audience engages with videos',
		'ababil-player-pro'
	),
];

const Done = ( { goToPreviousStep } ) => {
	const { completeOnboarding, isSubmitting } = useCompleteOnboarding();

	const handleCreateVideo = () =>
		completeOnboarding(
			window.ababilPlayer?.createMediaUrl ||
				'post-new.php?post_type=ababil_video'
		);

	const handleGoToDashboard = () =>
		completeOnboarding(
			window.ababilPlayer?.dashboardUrl || 'admin.php?page=ababil-dashboard'
		);

	return (
		<Container direction="column" gap="lg" className="gap-6">
			<Container direction="column" gap="xs">
				<Title
					size="lg"
					tag="h3"
					title={ __( "You're All Set!", 'ababil-player-pro' ) }
				/>
				<Text size={ 14 } weight={ 400 } color="secondary">
					{ __(
						'Your video player is configured and ready to use. Add videos to any page or post using Ababil Player Pro blocks, or manage your video library from the Media Hub.',
						'ababil-player-pro'
					) }
				</Text>
			</Container>

			<Container direction="column" gap="xs">
				<Text size={ 14 } weight={ 600 } color="primary">
					{ __(
						'Quick Tips to Get the Most Out of Ababil Player Pro:',
						'ababil-player-pro'
					) }
				</Text>
				{ TIPS.map( ( tip, index ) => (
					<Container key={ index } direction="row" align="center" gap="xs">
						<Check className="size-4 text-icon-interactive flex-shrink-0" />
						<Text size={ 14 } weight={ 400 } color="secondary">
							{ tip }
						</Text>
					</Container>
				) ) }
			</Container>

			<hr className="border-t border-solid border-border-subtle border-b-0 m-0 w-full" />

			<Container direction="row" align="center" className="justify-between">
				<Button
					icon={ <ChevronLeft /> }
					variant="outline"
					onClick={ goToPreviousStep }
				>
					{ __( 'Back', 'ababil-player-pro' ) }
				</Button>
				<Container direction="row" align="center" gap="sm">
					<Button
						variant="ghost"
						className="text-text-tertiary"
						onClick={ handleGoToDashboard }
						disabled={ isSubmitting }
					>
						{ __( 'Go to Dashboard', 'ababil-player-pro' ) }
					</Button>
					<Button
						iconPosition="right"
						icon={ <ChevronRight /> }
						onClick={ handleCreateVideo }
						disabled={ isSubmitting }
					>
						{ __( 'Create Your First Video', 'ababil-player-pro' ) }
					</Button>
				</Container>
			</Container>
		</Container>
	);
};

export default Done;

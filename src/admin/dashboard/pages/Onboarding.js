import { useState } from 'react';
import { Button, Text, Topbar, ProgressSteps, Container } from '@bsf/force-ui';
import { X } from 'lucide-react';
import AbabilPlayerProIcon from '../components/AbabilPlayerProIcon';
import useCompleteOnboarding from '../hooks/useCompleteOnboarding';
import Welcome from '../components/Onboarding/Welcome';
import Integrations from '../components/Onboarding/Integrations';
import Done from '../components/Onboarding/Done';
import UserInfo from '../components/Onboarding/UserInfo';

import { __ } from '@wordpress/i18n';

const onboardingSteps = [
	{ id: 'welcome', component: Welcome, maxWidth: 'max-w-xl' },
	{ id: 'user_info', component: UserInfo, maxWidth: 'max-w-2xl' },
	{ id: 'integrations', component: Integrations, maxWidth: 'max-w-2xl' },
	{ id: 'done', component: Done, maxWidth: 'max-w-2xl' },
];

const VISIBLE_STEPS = 4;

const Onboarding = () => {
	const [ currentStepIndex, setCurrentStepIndex ] = useState( 0 );

	const ababilData = window.ababilPlayer || {};
	const currentUser = ababilData.currentUser || {};
	const [ userInfoData, setUserInfoData ] = useState( {
		firstName: currentUser.first_name || '',
		lastName: currentUser.last_name || '',
		email: currentUser.user_email || '',
		subscribe: false,
		usageOptIn: false,
	} );

	const goToNextStep = () => {
		if ( currentStepIndex < onboardingSteps.length - 1 ) {
			setCurrentStepIndex( currentStepIndex + 1 );
		}
	};

	const goToPreviousStep = () => {
		if ( currentStepIndex > 0 ) {
			setCurrentStepIndex( currentStepIndex - 1 );
		}
	};

	const { exitOnboarding, isSubmitting } = useCompleteOnboarding();

	const isDoneStep = currentStepIndex >= VISIBLE_STEPS;
	const currentStep = onboardingSteps[ currentStepIndex ];
	const CurrentStepComponent = currentStep.component;

	return (
		<Container
			direction="column"
			gap="none"
			className="bg-background-secondary min-h-screen overflow-x-hidden"
		>
			{ /* Sticky Topbar */ }
			<div className="ababil-onboarding-topbar">
				<Topbar className="bg-background-secondary">
					<Topbar.Left>
						<Topbar.Item>
							<AbabilPlayerProIcon />
							<Text size={ 14 } weight={ 600 } className="ml-2">
								{ __( 'Ababil Player Pro', 'ababil-player-pro' ) }
							</Text>
						</Topbar.Item>
					</Topbar.Left>
					<Topbar.Middle>
						<Topbar.Item>
							<ProgressSteps
								currentStep={
									isDoneStep ? VISIBLE_STEPS + 1 : currentStepIndex + 1
								}
								variant="number"
								type="inline"
								completedVariant="number"
							>
								{ Array.from( { length: VISIBLE_STEPS } ).map( ( _, index ) => (
									<ProgressSteps.Step key={ index } />
								) ) }
							</ProgressSteps>
						</Topbar.Item>
					</Topbar.Middle>
					<Topbar.Right>
						<Topbar.Item>
							<Button
								icon={ <X className="size-4" /> }
								iconPosition="right"
								size="xs"
								variant="ghost"
								disabled={ isSubmitting }
								onClick={ () =>
									exitOnboarding( isDoneStep ? null : currentStep.id )
								}
								className="align-middle"
							>
								{ __( 'Exit Guided Setup', 'ababil-player-pro' ) }
							</Button>
						</Topbar.Item>
					</Topbar.Right>
				</Topbar>
			</div>

			{ /* Scrollable content area */ }
			<Container className="p-7 w-full mt-7">
				<Container
					direction="column"
					className={ `w-full border-0.5 border-solid border-border-subtle bg-background-primary shadow-sm rounded-xl mx-auto p-7 ${ currentStep.maxWidth }` }
				>
					<CurrentStepComponent
						goToNextStep={ goToNextStep }
						goToPreviousStep={ goToPreviousStep }
						userInfoData={ userInfoData }
						setUserInfoData={ setUserInfoData }
					/>
				</Container>
			</Container>
		</Container>
	);
};

export default Onboarding;

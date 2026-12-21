import { useState } from 'react';
import {
	Button,
	Text,
	Title,
	Container,
	Input,
	Checkbox,
	Label,
	toast,
} from '@bsf/force-ui';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import wpApiFetch from '@wordpress/api-fetch';

import { __ } from '@wordpress/i18n';

const UserInfo = ( {
	goToNextStep,
	goToPreviousStep,
	userInfoData = {},
	setUserInfoData,
} ) => {
	const formData = userInfoData;
	const [ isSaving, setIsSaving ] = useState( false );

	const updateField = ( field, value ) => {
		setUserInfoData( ( prev ) => ( { ...prev, [ field ]: value } ) );
	};

	const handleSubmit = async () => {
		setIsSaving( true );

		try {
			const response = await wpApiFetch( {
				path: '/ababil-player-pro/v1/onboarding/save-user-info',
				method: 'POST',
				data: {
					firstName: formData.firstName,
					lastName: formData.lastName,
					email: formData.email,
					subscribe: formData.subscribe,
					usageOptIn: formData.usageOptIn,
				},
			} );

			if ( formData.subscribe ) {
				toast.success(
					response?.message ||
						__( 'Thanks for subscribe, you will get update about Ababil new products.', 'ababil-player-pro' )
				);
			}
		} catch ( error ) {
			toast.error( __( 'Error!', 'ababil-player-pro' ), {
				description: __(
					'Failed to save your information. Please try again.',
					'ababil-player-pro'
				),
			} );
			setIsSaving( false );
			return;
		}

		setIsSaving( false );
		goToNextStep();
	};

	const handleSkip = () => {
		goToNextStep();
	};

	return (
		<div>
			<Container direction="column" gap="lg" className="gap-6">
				{ /* Header */ }
				<Container direction="column" gap="xs">
					<Title
						size="lg"
						tag="h2"
						title={ __( 'Get the best start', 'ababil-player-pro' ) }
					/>
					<Text size={ 14 } weight={ 400 } color="secondary">
						{ __(
							'Get helpful updates, new features, and tips to make your website better, while helping us improve Ababil Player Pro.',
							'ababil-player-pro'
						) }
					</Text>
				</Container>

				{ /* Form Fields */ }
				<div className="grid grid-cols-2 gap-6">
					{ /* First Name */ }
					<div>
						<Input
							size="md"
							label={ __( 'First Name', 'ababil-player-pro' ) }
							placeholder={ __( 'First Name', 'ababil-player-pro' ) }
							value={ formData.firstName }
							onChange={ ( value ) => updateField( 'firstName', value ) }
						/>
					</div>

					{ /* Last Name */ }
					<div>
						<Input
							size="md"
							label={ __( 'Last Name', 'ababil-player-pro' ) }
							placeholder={ __( 'Last Name', 'ababil-player-pro' ) }
							value={ formData.lastName }
							onChange={ ( value ) => updateField( 'lastName', value ) }
						/>
					</div>

					{ /* Email - full width */ }
					<div className="col-span-2">
						<Input
							size="md"
							type="email"
							label={ __( 'Email', 'ababil-player-pro' ) }
							placeholder={ __( 'Email', 'ababil-player-pro' ) }
							value={ formData.email }
							onChange={ ( value ) => updateField( 'email', value ) }
						/>
					</div>

					{ /* Communication Preferences */ }
					<div
						className="col-span-2 flex flex-col gap-3"
						role="group"
						aria-labelledby="communicationPreferences"
					>
						<Label tag="span" size="sm" id="communicationPreferences">
							{ __( 'Communication preferences', 'ababil-player-pro' ) }
						</Label>
						<div className="flex items-start gap-2 [&>div]:mt-[1px]">
							<Checkbox
								size="sm"
								id="subscribe"
								checked={ formData.subscribe }
								onChange={ ( checked ) => updateField( 'subscribe', checked ) }
							/>
							<label htmlFor="subscribe" className="cursor-pointer">
								<Text size={ 14 } weight={ 400 } color="secondary">
									{ __(
										'Subscribe to Ababil updates (stored on this site)',
										'ababil-player-pro'
									) }
								</Text>
							</label>
						</div>
						<div className="flex items-start gap-2 [&>div]:mt-[1px]">
							<Checkbox
								size="sm"
								id="usageOptIn"
								checked={ formData.usageOptIn }
								onChange={ ( checked ) => updateField( 'usageOptIn', checked ) }
							/>
							<label htmlFor="usageOptIn" className="cursor-pointer">
								<Text size={ 14 } weight={ 400 } color="secondary">
									{ __(
										'Share anonymous usage data to help improve Ababil Player Pro.',
										'ababil-player-pro'
									) }{ ' ' }
									<a
										href="https://freelancer.ameerbaksh.in/help/"
										target="_blank"
										rel="noopener noreferrer"
										className="text-text-secondary underline"
										onClick={ ( e ) => e.stopPropagation() }
									>
										{ __( 'Learn more', 'ababil-player-pro' ) }
									</a>
								</Text>
							</label>
						</div>
					</div>
				</div>

				{ /* Divider */ }
				<hr className="border-t border-solid border-border-subtle border-b-0 m-0 w-full" />

				{ /* Footer Buttons */ }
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
							className="text-text-tertiary"
							variant="ghost"
							onClick={ handleSkip }
						>
							{ __( 'Skip', 'ababil-player-pro' ) }
						</Button>
						<Button
							iconPosition="right"
							icon={ <ChevronRight /> }
							onClick={ handleSubmit }
							disabled={ isSaving }
						>
							{ isSaving
								? __( 'Saving...', 'ababil-player-pro' )
								: __( 'Continue', 'ababil-player-pro' ) }
						</Button>
					</Container>
				</Container>
			</Container>
		</div>
	);
};

export default UserInfo;

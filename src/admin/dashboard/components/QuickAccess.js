import React from 'react';
import { __ } from '@wordpress/i18n';
import { Container, Label, Text } from '@bsf/force-ui';
import {
	HelpCircle,
	Star,
	Headphones,
	Crown,
	Bot,
} from 'lucide-react';
import useUpgradeCTA from '../hooks/useUpgradeCTA';
import { useHistory } from '../router/router';

const QuickAccess = () => {
	// Plugin status data from WordPress
	const ababilPlayerData = window.ababilPlayer || {};
	const history = useHistory();
	const upgrade = useUpgradeCTA( history );

	const quickAccessItems = [
		{
			id: 'ai',
			icon: <Bot className="w-4 h-4" />,
			label: __( 'Explore AI Abilities', 'ababil-player-pro' ),
			badge: __( 'New', 'ababil-player-pro' ),
			link: `${
				ababilPlayerData?.dashboardUrl || '#'
			}&tab=Settings&section=mcp`,
			internal: true,
			// The MCP section reads /wp/v2/settings, so only show the shortcut to
			// users who can actually load it.
			condition:
				ababilPlayerData?.abilitiesSupported !== false &&
				ababilPlayerData?.canManageOptions !== false,
		},
		{
			id: '2',
			icon: <HelpCircle className="w-4 h-4" />,
			label: __( 'Help Center', 'ababil-player-pro' ),
			link: 'https://freelancer.ameerbaksh.in/help/',
		},
		{
			id: '3',
			icon: <Headphones className="w-4 h-4" />,
			label: __( 'Open Support Ticket', 'ababil-player-pro' ),
			link: 'https://freelancer.ameerbaksh.in/support/create-ticket.php',
		},
		{
			id: '4',
			icon: <Star className="w-4 h-4" />,
			label: __( 'Leave Us a Review', 'ababil-player-pro' ),
			link: 'https://github.com/aamirpali/ababil-members',
		},
		{
			id: '5',
			icon: <Crown className="w-4 h-4" />,
			label: upgrade.label,
			link: upgrade.href,
			internal: upgrade.isProActive,
			onClick: upgrade.onClick,
			condition: ! upgrade.isPremium,
		},
	];

	return (
		<Container
			containerType="flex"
			direction="column"
			className="p-3 border-0.5 border-solid rounded-xl shadow-sm bg-background-primary border-border-subtle"
			gap="xs"
		>
			<Container.Item className="p-1 md:w-full lg:w-full">
				<Label className="font-semibold">
					{ __( 'Quick Access', 'ababil-player-pro' ) }
				</Label>
			</Container.Item>
			<Container.Item className="flex flex-col gap-1 p-1 rounded-lg md:w-full lg:w-full bg-field-primary-background">
				{ quickAccessItems.map(
					( button ) =>
						button?.condition !== false && (
							<Text
								key={ button.id }
								as="a"
								href={ button.link }
								target={ button.internal ? '_self' : '_blank' }
								rel={ button.internal ? undefined : 'noreferrer' }
								onClick={ button.onClick }
								aria-label={ button.label }
								className="flex items-center gap-1 p-2 rounded-md bg-background-primary shadow-soft-shadow-inner no-underline hover:no-underline cursor-pointer"
							>
								<Container
									containerType="flex"
									direction="row"
									className="items-center gap-1 p-1"
									align="center"
								>
									<Container.Item className="flex items-center justify-center text-text-primary">
										{ button.icon }
									</Container.Item>
									<Container.Item className="flex items-start gap-1.5">
										<Text className="px-1 py-0 text-sm font-medium text-text-primary">
											{ button.label }
										</Text>
										{ button.badge && (
											<span className="mt-0.5 shrink-0 rounded-full bg-brand-primary-600 px-1 text-[9px] font-semibold uppercase tracking-wide text-white">
												{ button.badge }
											</span>
										) }
									</Container.Item>
								</Container>
							</Text>
						)
				) }
			</Container.Item>
		</Container>
	);
};

export default QuickAccess;

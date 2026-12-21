import { __, sprintf } from '@wordpress/i18n';
import {
	Button,
	Topbar,
	Badge,
	Tabs,
	Tooltip,
	DropdownMenu,
} from '@bsf/force-ui';
import { CircleHelp, Book, Ticket, Youtube, Info } from 'lucide-react';
import { useLocation } from '../router/router';
import Link from './Link';
import AbabilPlayerProIcon from './AbabilPlayerProIcon';
import UpgradeNotice from './UpgradeNotice';

const NAV_ITEMS_ALL = [
	{ slug: 'Dashboard', text: __( 'Dashboard', 'ababil-player-pro' ) },
	{ slug: 'MediaHub', text: __( 'Media Hub', 'ababil-player-pro' ) },
	{ slug: 'Analytics', text: __( 'Analytics', 'ababil-player-pro' ) },
	{
		slug: 'Emails',
		text: __( 'Emails', 'ababil-player-pro' ),
		requireManageOptions: true,
	},
	{ slug: 'Settings', text: __( 'Settings', 'ababil-player-pro' ) },
	{ slug: 'Learn', text: __( 'Learn', 'ababil-player-pro' ) },
];

const getNavItems = () => {
	const canManageEmails = !! window?.ababilPlayer?.canManageEmailSubmissions;
	return NAV_ITEMS_ALL.filter( ( item ) => {
		if ( item.requireManageOptions && ! canManageEmails ) {
			return false;
		}
		return true;
	} );
};

const HeaderItem = ( { icon: Icon, onClick, markup, isActive = false } ) => {
	if ( markup ) {
		return markup;
	}

	return (
		<Button
			className={ `${
				isActive ? 'text-brand-primary-600 bg-button-tertiary-hover' : ''
			}` }
			icon={ <Icon aria-label="icon" role="img" /> }
			iconPosition="left"
			size="sm"
			tag="button"
			type="button"
			variant="ghost"
			onClick={ onClick }
		></Button>
	);
};

const Navbar = () => {
	const location = useLocation();
	const currentTab = location.params?.tab || 'Dashboard';

	const VERSION = window?.ababilPlayer?.version
		? sprintf(
				/* translators: %s: Ababil Player Pro version number */
				__( 'v%s', 'ababil-player-pro' ),
				window.ababilPlayer.version
		  )
		: false;

	const PRO_VERSION = window?.ababilPlayer?.proVersion
		? sprintf(
				/* translators: %s: Ababil Player Pro version number */
				__( 'v%s', 'ababil-player-pro' ),
				window.ababilPlayer.proVersion
		  )
		: false;

	const premiumVersionName = __('Included', 'ababil-player-pro');

	const topHeaderRightItems = [
		{
			icon: CircleHelp,
			label: 'Circle',
			markup: (
				<DropdownMenu placement="bottom-end">
					<DropdownMenu.Trigger>
						<Button
							icon={ <CircleHelp aria-label="icon" role="img" /> }
							iconPosition="left"
							size="sm"
							tag="button"
							type="button"
							variant="ghost"
						/>
					</DropdownMenu.Trigger>
					<DropdownMenu.ContentWrapper>
						<DropdownMenu.Content className="w-60">
							<DropdownMenu.List>
								<DropdownMenu.Item
									onClick={ () =>
										window.open( 'https://freelancer.ameerbaksh.in/help/' )
									}
								>
									<Book aria-label="icon" role="img" />
									<span>{ __( 'Knowledge base', 'ababil-player-pro' ) }</span>
								</DropdownMenu.Item>
								<DropdownMenu.Item
									onClick={ () =>
										window.open( 'https://freelancer.ameerbaksh.in/support/create-ticket.php' )
									}
								>
									<Ticket aria-label="icon" role="img" />
									<span>{ __( 'Support ticket', 'ababil-player-pro' ) }</span>
								</DropdownMenu.Item>
								<DropdownMenu.Item
									onClick={ () =>
										window.open(
											'https://freelancer.ameerbaksh.in/help/'
										)
									}
								>
									<Youtube aria-label="icon" role="img" />
									<span>{ __( 'Video tutorials', 'ababil-player-pro' ) }</span>
								</DropdownMenu.Item>
							</DropdownMenu.List>
						</DropdownMenu.Content>
					</DropdownMenu.ContentWrapper>
				</DropdownMenu>
			),
		},
	];

	return (
		<>
			<UpgradeNotice />
			<Topbar
				className={ `py-0 min-h-fit max-h-14 z-10 shadow-sm sticky top-[var(--ababil-admin-bar-h)] bg-background-primary` }
			>
				<Topbar.Left>
					<Topbar.Item>
						<Link
							params={ {
								page: 'ababil-dashboard',
								tab: 'Dashboard',
							} }
						>
							<AbabilPlayerProIcon />
						</Link>
					</Topbar.Item>
				</Topbar.Left>

				<Topbar.Middle align="left">
					<Tabs.Group
						activeItem={ currentTab }
						iconPosition="left"
						orientation="horizontal"
						size="sm"
						variant="underline"
						width="auto"
					>
						{ getNavItems().map( ( item ) => (
							<Link
								key={ item.slug }
								params={ {
									page: 'ababil-dashboard',
									tab: item.slug,
								} }
							>
								<Tabs.Tab
									slug={ item.slug }
									text={ item.text }
									className="h-14 text-sm"
								/>
							</Link>
						) ) }
					</Tabs.Group>
				</Topbar.Middle>

				<Topbar.Right gap="xs">
					<Topbar.Item className="gap-2">
						<Tooltip
							arrow
							placement="bottom"
							title={ __( 'Core', 'ababil-player-pro' ) }
							triggers={ [ 'hover', 'focus' ] }
							variant="dark"
						>
							<Badge
								label={ VERSION }
								className="cursor-default"
								size="sm"
								variant="neutral"
								closable={ false }
							/>
						</Tooltip>

						{ window?.ababilPlayer?.license_status === 'licensed' &&
							PRO_VERSION && (
								<Tooltip
									arrow
									placement="bottom"
									className=""
									title={ premiumVersionName }
									triggers={ [ 'hover', 'focus' ] }
									variant="dark"
								>
									<Badge
										label={ PRO_VERSION }
										className="cursor-default !text-[#16a34a] !bg-[#16a34a]/10 !border-[#16a34a]/20"
										size="sm"
										variant="neutral"
										closable={ false }
									/>
								</Tooltip>
							) }

						{ window?.ababilPlayer?.license_status === 'unlicensed' && (
							<Tooltip
								arrow
								placement="bottom"
								className=""
								title={ __( 'Active', 'ababil-player-pro' ) }
								triggers={ [ 'hover', 'focus' ] }
								variant="dark"
							>
								<Badge
									label={ __( 'Active', 'ababil-player-pro' ) }
									className="cursor-default"
									size="sm"
									variant="red"
									closable={ false }
									icon={ <Info /> }
								/>
							</Tooltip>
						) }
					</Topbar.Item>

					<Topbar.Item className="gap-2">
						{ topHeaderRightItems.map( ( item, index ) => (
							<HeaderItem
								key={ `${ item.label }-${ index }` }
								{ ...item }
								isCollapsed={ true }
							/>
						) ) }
					</Topbar.Item>
				</Topbar.Right>
			</Topbar>
		</>
	);
};

export default Navbar;

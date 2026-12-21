import { __ } from '@wordpress/i18n';
import { Download } from 'lucide-react';
import LinkButton from './LinkButton';

/**
 * Inline note shown under the master switch when the MCP Adapter plugin is
 * required. Offers a one-click install/activate action and a real manual
 * download link as a fallback if the request fails.
 *
 * @param {Object} props
 * @param {Object} props.adapter     Install lifecycle from useMcpAdapterInstall.
 * @param {string} props.downloadUrl Manual download URL for the adapter zip.
 */
const McpAdapterRequiredNote = ( { adapter, downloadUrl } ) => {
	const { status, busy, install, activate } = adapter;
	const isInstalledButInactive = status === 'inactive';

	let statusText = null;
	if ( busy && isInstalledButInactive ) {
		statusText = __( 'Activating…', 'ababil-player-pro' );
	} else if ( busy ) {
		statusText = __( 'Installing…', 'ababil-player-pro' );
	}

	return (
		<div className="text-sm text-text-secondary">
			{ __( 'Requires the MCP Adapter plugin.', 'ababil-player-pro' ) }{ ' ' }
			<LinkButton
				onClick={ isInstalledButInactive ? activate : install }
				disabled={ busy }
				aria-busy={ busy }
			>
				<span aria-live="polite">{ statusText }</span>
				{ ! busy && (
					<>
						<Download className="size-3" />
						{ isInstalledButInactive
							? __( 'Activate MCP Adapter', 'ababil-player-pro' )
							: __( 'Install MCP Adapter', 'ababil-player-pro' ) }
					</>
				) }
			</LinkButton>{ ' ' }
			<span className="text-text-tertiary">
				{ __( 'or', 'ababil-player-pro' ) }{ ' ' }
				<LinkButton href={ downloadUrl }>
					{ __( 'download it manually', 'ababil-player-pro' ) }
				</LinkButton>
			</span>
		</div>
	);
};

export default McpAdapterRequiredNote;

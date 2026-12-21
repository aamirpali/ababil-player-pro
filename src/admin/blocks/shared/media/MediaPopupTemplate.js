/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
const { Modal } = wp.components;

import './MediaPopupTemplate.scss';

export default ( {
	onClose,
	title,
	header,
	error,
	mainContent,
	sidebar,
	footer,
} ) => {
	return (
		<Modal
			isFullScreen
			title={ title ? title : __( 'Add Media', 'ababil-player-pro' ) }
			onRequestClose={ onClose }
			className="ababil-media-popup-template"
			overlayClassName="ababil-player-pro__modal-overlay"
		>
			<div className="ababil-media-popup-template__grid" data-cy="media-modal">
				<div className="ababil-media-popup-template__header">
					<div className="ababil-media-popup-template__header-row">
						{ header }
					</div>
					{ error }
				</div>
				<div className="ababil-media-popup-template__main">{ mainContent }</div>
				<div className="ababil-media-popup-template__sidebar">{ sidebar }</div>
				<div className="ababil-media-popup-template__footer">{ footer }</div>
			</div>
		</Modal>
	);
};

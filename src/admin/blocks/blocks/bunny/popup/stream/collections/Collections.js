import './Collections.scss';

import { __ } from '@wordpress/i18n';
const { useEffect } = wp.element;
const { useSelect, dispatch } = wp.data;

import Collection from './Collection';

export default () => {
	const collections = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).collections()
	);
	const type = useSelect( ( select ) =>
		select( 'ababil-player-pro/bunny-popup' ).requestType()
	);

	const fetchCollections = async () => {
		try {
			const response = await wp.apiFetch( {
				path: wp.url.addQueryArgs(
					`ababil-player-pro/v1/bunny/stream/collections`,
					{
						type,
						items_per_page: 500,
					}
				),
			} );
			dispatch( 'ababil-player-pro/bunny-popup' ).setCollections( response?.items );
		} catch ( e ) {
			if ( e?.data?.status === 401 ) {
				return;
			}
			dispatch( 'ababil-player-pro/bunny-popup' ).addError( e.message );
		}
	};

	useEffect( () => {
		fetchCollections();
	}, [] );

	return (
		!! collections.length && (
			<div>
				<h2>{ __( 'Collections', 'ababil-player-pro' ) }</h2>
				<div className="ababil-stream-collections">
					{ collections.map( ( collection ) => (
						<Collection collection={ collection } key={ collection.guid } />
					) ) }
				</div>
			</div>
		)
	);
};

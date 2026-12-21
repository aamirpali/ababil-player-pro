import { __ } from '@wordpress/i18n';
const { Flex, FlexBlock, FlexItem, FormFileUpload } = wp.components;
const { dispatch } = wp.data;
import CreateCollection from './collections/CreateCollection';

export default ( { afterUpload } ) => {
	return (
		<Flex>
			<FlexBlock>
				<Flex justify="flex-start">
					<FormFileUpload
						multiple
						isPrimary
						accept="video/mp4,video/x-m4v,video/*"
						onChange={ ( e ) => {
							if ( ! e.target.files ) {
								return;
							}
							dispatch( 'ababil-player-pro/bunny-popup' ).addUploads(
								e.target.files
							);
							jQuery( e.target ).val( null );
						} }
					>
						{ __( 'Upload Videos', 'ababil-player-pro' ) }
					</FormFileUpload>{ ' ' }
					<CreateCollection />
					{ !! afterUpload && afterUpload }
				</Flex>
			</FlexBlock>
			<FlexItem>
				{ /* <Flex align={"stretch"}>
          <input
            class="components-text-control__input"
            type="text"
            placeholder={__("Search for a video...", "ababil-player-pro")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
          <Button
            isPrimary
            size="small"
            onClick={(e) => {
              e.preventDefault();
              onSearch && onSearch(search);
            }}
          >
            {__("Search", "ababil-player-pro")}
          </Button>
        </Flex> */ }
			</FlexItem>
		</Flex>
	);
};

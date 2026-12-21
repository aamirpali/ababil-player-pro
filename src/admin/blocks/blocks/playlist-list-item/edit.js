import { AbabilPlaylistItem } from "@ababil-player-pro/components-react";
import {
  InspectorControls,
  RichText,
  useBlockProps,
} from "@wordpress/block-editor";
import { PanelBody, TextControl } from "@wordpress/components";
import { store as coreStore } from "@wordpress/core-data";
import { useSelect } from "@wordpress/data";
import { __ } from "@wordpress/i18n";

export default (props) => {
  const { attributes, setAttributes, context } = props;
  const { id, title, duration } = attributes;
  const blockProps = useBlockProps();

  const { entityTitle } = useSelect(
    (select) => {
      const queryArgs = ["postType", "ababil_video", id];
      const videoRecord = select(coreStore).getEntityRecord(...queryArgs);
      return {
        entityTitle: videoRecord ? videoRecord?.title : null,
      };
    },
    [id]
  );

  return (
    <>
      <InspectorControls>
        <PanelBody title={__("General", "ababil-player-pro")} initialOpen={true}>
          <TextControl
            label={__("Title", "ababil-player-pro")}
            value={title}
            onChange={(value) => {
              setAttributes({ title: value });
            }}
          />
          <TextControl
            label={__("Duration", "ababil-player-pro")}
            value={duration}
            onChange={(value) => {
              setAttributes({ duration: value });
            }}
          />
        </PanelBody>
      </InspectorControls>

      <div {...blockProps}>
        <AbabilPlaylistItem
          active={context["ababil-player-pro/playlist-media-id"] === id}
        >
          <div className="item-title" slot="item-title">
            <RichText
              tagName="span"
              value={!title ? entityTitle : title}
              allowedFormats={[]}
              onChange={(title) => setAttributes({ title })}
              placeholder={__("Title...", "ababil-player-pro")}
            />
          </div>
          <div className="item-duration" slot="item-duration">
            <RichText
              tagName="span"
              value={duration}
              allowedFormats={[]}
              onChange={(duration) => setAttributes({ duration })}
            />
          </div>
        </AbabilPlaylistItem>
      </div>
    </>
  );
};

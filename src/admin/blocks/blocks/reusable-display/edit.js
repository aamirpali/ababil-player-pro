import "./edit.scss";
import {
  useBlockProps,
  useInnerBlocksProps,
  store as blockEditorStore,
  __experimentalUseBlockPreview as useBlockPreview,
} from "@wordpress/block-editor";
import { BlockControls, InspectorControls } from "@wordpress/block-editor";
import {
  Button,
  Placeholder,
  Spinner,
  Toolbar,
  PanelBody,
  BaseControl,
  Flex,
} from "@wordpress/components";
import { store as coreStore, useEntityBlockEditor } from "@wordpress/core-data";
import { useSelect, useDispatch, select } from "@wordpress/data";
import { __ } from "@wordpress/i18n";
import MediaProviders from "../../shared/MediaProviders";
import { Icon, symbolFilled, edit } from "@wordpress/icons";
import { useState, useEffect, useMemo } from "@wordpress/element";
import EditContext from "./context";
import { createBlock } from "@wordpress/blocks";

export default ({ attributes, context, clientId, isSelected }) => {
  const [isEditing, setIsEditing] = useState(null);
  const { selectBlock, replaceBlock } = useDispatch(blockEditorStore);
  const { id: idAttribute } = attributes;
  const id = context["ababil-player-pro/playlist-media-id"] || idAttribute;
  const blockProps = useBlockProps();
  const [blocks, onInput, onChange] = useEntityBlockEditor(
    "postType",
    "ababil_video",
    { id }
  );

  const mediaBlocks = useMemo(() => {
    return (blocks || []).filter(
      (block) => block.name === "ababil-player-pro/reusable-edit"
    );
  }, [blocks]);

  const hasSrc = useMemo(() => {
    return (mediaBlocks?.[0]?.innerBlocks || []).some(
      (block) => block.attributes.src
    );
  }, [mediaBlocks]);

  const blockPreviewProps = useBlockPreview({
    blocks: mediaBlocks,
    props: blockProps,
  });

  const innerBlocksProps = useInnerBlocksProps(blockProps, {
    value: blocks,
    onInput,
    onChange,
    templateLock: "all",
  });

  const { media, canEdit, isMissing, hasResolved } = useSelect(
    (select) => {
      const queryArgs = ["postType", "ababil_video", id];
      const hasResolved = select(coreStore).hasFinishedResolution(
        "getEntityRecord",
        queryArgs
      );
      const media = select(coreStore).getEntityRecord(...queryArgs);
      const canEdit = select(coreStore).canUserEditEntityRecord(...queryArgs);
      return {
        media,
        canEdit,
        isMissing: hasResolved && !media && id,
        hasResolved,
        isResolving: select(coreStore).isResolving(
          "getEntityRecord",
          queryArgs
        ),
      };
    },
    [id, clientId]
  );

  // we can edit the original if there is a block src,
  // the user can edit, and there is a src or provider_video_id.
  const canEditOriginal = useMemo(() => {
    return (
      !!hasSrc &&
      !!canEdit &&
      !!(media?.details?.src || media?.details?.provider_video_id)
    );
  }, [hasSrc, canEdit, media?.details?.src, media?.details?.provider_video_id]);

  // set the selection based on if editing or not.
  useEffect(() => {
    // Prevent initial focus on page load.
    if (isEditing === null) {
      return;
    }

    // we need setimeout to ensure the block is selected after it is rendered.
    // this is because we swap between preview and regular inner blocks.
    setTimeout(() => {
      const blocks = select(blockEditorStore).getBlocks(clientId);
      const innerBlockClientId = blocks?.[0]?.innerBlocks?.[0]?.clientId;
      if (innerBlockClientId && isEditing && canEditOriginal) {
        selectBlock(innerBlockClientId);
      } else {
        selectBlock(clientId);
      }
    });
  }, [isEditing]);

  // make sure innermost block is always selected when this block is selected.
  // if we are not in edit mode, it won't have any inner blocks anyway.
  useEffect(() => {
    const blocks = select(blockEditorStore).getBlocks(clientId);
    const innerBlockClientId = blocks?.[0]?.innerBlocks?.[0]?.clientId;
    if (innerBlockClientId) {
      selectBlock(innerBlockClientId);
    }
  }, [isSelected]);

  if (!hasResolved) {
    return (
      <div {...blockProps}>
        <Placeholder>
          <Spinner />
        </Placeholder>
      </div>
    );
  }

  if (!id && context["ababil-player-pro/playlist-media-id"] !== undefined) {
    return (
      <div {...blockProps}>
        <Placeholder
          className="ababil-reusable-display-edit__placeholder"
          withIllustration
        />
      </div>
    );
  }

  if (isMissing) {
    return (
      <div {...blockProps}>
        {__(
          "The selected media item has been deleted or is unavailable.",
          "ababil-player-pro"
        )}
      </div>
    );
  }

  if (!blocks.length) {
    return (
      <div {...blockProps}>
        <MediaProviders
          sync={false}
          onSelect={(type) => {
            replaceBlock(clientId, createBlock(`ababil-player-pro/${type}`));
          }}
          onSelectMedia={false}
        />
      </div>
    );
  }

  if (!canEditOriginal || isEditing) {
    return (
      <EditContext.Provider value={{ isEditing, setIsEditing }}>
        <div {...innerBlocksProps} />
      </EditContext.Provider>
    );
  }

  return (
    <>
      {canEditOriginal && (
        <>
          <BlockControls>
            <Toolbar>
              <Button icon={edit} onClick={() => setIsEditing(true)}>
                {__("Edit Original", "ababil-player-pro")}
              </Button>
            </Toolbar>
          </BlockControls>
          <InspectorControls>
            <PanelBody>
              <Flex align="center" justify="flex-start">
                <Icon icon={symbolFilled} />
                <h2 className="block-editor-block-card__title">
                  {__("Synced", "ababil-player-pro")}
                </h2>
              </Flex>

              <BaseControl
                className="ababil-reusable-display-edit__base-control"
                help={__(
                  "This item is synced with the media hub and can be reused across your site.",
                  "ababil-player-pro"
                )}
              ></BaseControl>

              <Button
                icon={edit}
                onClick={() => setIsEditing(true)}
                variant="secondary"
              >
                {__("Edit Original", "ababil-player-pro")}
              </Button>
            </PanelBody>
          </InspectorControls>

          <div {...blockProps}>
            <div {...blockPreviewProps} />
          </div>
        </>
      )}
    </>
  );
};

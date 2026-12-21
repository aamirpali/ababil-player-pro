import { useBlockProps, useInnerBlocksProps } from "@wordpress/block-editor";
import { useSelect, useDispatch } from "@wordpress/data";
import { Placeholder } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { button as buttonIcon } from "@wordpress/icons";
import Tag from "../../shared/components/Tag";
import "./edit.scss";
import TriggerSelection from "../popup/components/TriggerSelection";
import { usePopupTemplate } from "../popup/hooks/usePopupTemplate";

export default ({ clientId }) => {
  // ================================================
  // Get context and block data
  // ================================================

  const { innerBlocks } = useSelect(
    (select) => ({
      innerBlocks: select("core/block-editor").getBlock(clientId).innerBlocks,
    }),
    [clientId]
  );

  const { replaceTemplate } = usePopupTemplate(clientId);

  const { setProModal } = useDispatch("ababil-player-pro/player");

  // ================================================
  // State checks
  // ================================================

  const hasInnerBlocks = innerBlocks && innerBlocks.length > 0;

  const blockProps = useBlockProps({
    className: "ababil-popup-trigger-edit",
    style: { position: "relative" },
  });

  // ================================================
  // Configure inner blocks
  // ================================================

  const innerBlocksProps = useInnerBlocksProps(
    {},
    {
      // Allow different blocks based on premium status - use core/image instead of core/cover for non-premium users.
      allowedBlocks: !ababilPlayer?.hasRequiredProVersion?.popups
        ? ["core/image", "core/buttons", "core/button", "core/paragraph"]
        : true,
    }
  );

  // ================================================
  // Render inner blocks
  // ================================================

  if (!hasInnerBlocks) {
    return (
      <Placeholder
        icon={buttonIcon}
        label={__("Popup Trigger", "ababil-player-pro")}
        instructions={__(
          "Select a trigger type for your video popup.",
          "ababil-player-pro"
        )}
        {...blockProps}
      >
        <TriggerSelection
          onTriggerTypeSelect={(type) => {
            if (
              type === "custom" &&
              !ababilPlayer?.hasRequiredProVersion?.popups
            ) {
              setProModal(true);
              return;
            }
            // Only replace the specific inner blocks with the selected type.
            // Reference the templates.js file for the available types.
            replaceTemplate({ type });
          }}
        />
      </Placeholder>
    );
  }

  return (
    <div {...blockProps}>
      <Tag
        label={__("Trigger", "ababil-player-pro")}
        className="ababil-popup-tag ababil-popup-trigger-edit__tag"
      />
      <div {...innerBlocksProps} />
    </div>
  );
};

import { useBlockProps, useInnerBlocksProps } from "@wordpress/block-editor";
import Context from "../popup/context/context";
import Tag from "../../shared/components/Tag";
import { __ } from "@wordpress/i18n";
import "./edit.scss";

export default ({ clientId }) => {
  const blockProps = useBlockProps({
    className: "ababil-popup-media-edit",
    style: { position: "relative" },
  });

  const innerBlocksProps = useInnerBlocksProps({
    className: "ababil-popup__content",
  });

  return (
    <Context.Consumer>
      {({ open }) => {
        if (!open) {
          return null;
        }

        return (
          <div {...blockProps}>
            <Tag
              label={__("Popup", "ababil-player-pro")}
              className="ababil-popup-tag ababil-popup-media-edit__tag"
            />
            <div className="ababil-popup__overlay">
              <button
                type="button"
                aria-label="Close"
                className="ababil-popup__close-button"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  aria-hidden="true"
                  focusable="false"
                  fill="white"
                >
                  <path d="m13.06 12 6.47-6.47-1.06-1.06L12 10.94 5.53 4.47 4.47 5.53 10.94 12l-6.47 6.47 1.06 1.06L12 13.06l6.47 6.47 1.06-1.06L13.06 12Z" />
                </svg>
              </button>
              <div {...innerBlocksProps} />
            </div>
          </div>
        );
      }}
    </Context.Consumer>
  );
};

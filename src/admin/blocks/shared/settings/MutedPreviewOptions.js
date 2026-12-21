/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
const {
  PanelRow,
  TextControl,
  SelectControl,
  BaseControl,
  Button,
  FocalPointPicker,
  RangeControl,
} = wp.components;
const { MediaUpload, MediaUploadCheck } = wp.blockEditor;
const { useState } = wp.element;

const VIDEO_OVERLAY_ALLOWED_MEDIA_TYPES = ["image"];

// import font for text
import "./settings-styles.css";

export default ({ attributes, setAttributes, instanceId }) => {
  const { mutedOverlay } = attributes;

  const videoOverlayDescription = `video-block__overlay-image-description-${instanceId}`;

  // handle poster select
  function onSelectOverlay(image) {
    setAttributes({
      mutedOverlay: {
        ...mutedOverlay,
        ...{ src: image.url },
      },
    });
  }

  function onRemoveOverlay() {
    setAttributes({
      mutedOverlay: {
        ...mutedOverlay,
        ...{ src: "" },
      },
    });
  }

  return (
    <>
      <MediaUploadCheck>
        <BaseControl className="editor-video-overlay-control">
          <BaseControl.VisualLabel>
            <p>{__("Overlay Image", "ababil-player-pro")}</p>
          </BaseControl.VisualLabel>
          <MediaUpload
            title={__("Select overlay image", "ababil-player-pro")}
            onSelect={onSelectOverlay}
            allowedTypes={VIDEO_OVERLAY_ALLOWED_MEDIA_TYPES}
            render={({ open }) => (
              <Button
                className="ababil-setting__poster"
                isPrimary
                onClick={open}
              >
                {!mutedOverlay?.src
                  ? __("Select", "ababil-player-pro")
                  : __("Replace", "ababil-player-pro")}
              </Button>
            )}
          />
          <p id={videoOverlayDescription} hidden>
            {mutedOverlay?.src
              ? sprintf(
                  __("The current overlay image url is %s", "ababil-player-pro"),
                  mutedOverlay?.src
                )
              : __(
                  "There is no overlay image currently selected",
                  "ababil-player-pro"
                )}
          </p>
          {!!mutedOverlay?.src && (
            <Button
              onClick={onRemoveOverlay}
              className="ababil-setting__remove-poster"
              isTertiary
            >
              {__("Remove", "ababil-player-pro")}
            </Button>
          )}
        </BaseControl>
      </MediaUploadCheck>
      {!!mutedOverlay?.src && (
        <FocalPointPicker
          url={""}
          dimensions={{ width: 160, height: 90 }}
          value={mutedOverlay?.focalPoint}
          onChange={(focalPoint) =>
            setAttributes({
              mutedOverlay: {
                ...mutedOverlay,
                ...{ focalPoint },
              },
            })
          }
        />
      )}
      {!!mutedOverlay?.src && (
        <RangeControl
          label={__("Max Width (%)", "ababil-player-pro")}
          value={mutedOverlay?.width}
          onChange={(width) =>
            setAttributes({
              mutedOverlay: {
                ...mutedOverlay,
                ...{ width },
              },
            })
          }
          min={1}
          max={100}
        />
      )}
    </>
  );
};

/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
const { ColorPicker, Button, withNotices, BaseControl, RangeControl } =
  wp.components;
const { MediaUpload, MediaUploadCheck } = wp.blockEditor;
const { useInstanceId } = wp.compose;
const { useState } = wp.element;
const { dispatch, useSelect } = wp.data;
import ProBadge from "@/admin/blocks/shared/components/ProBadge";

const VIDEO_LOGO_ALLOWED_MEDIA_TYPES = ["image"];

function PlayerSettings({ setAttributes, attributes, type }) {
  const instanceId = useInstanceId(PlayerSettings);
  const [pickerRender, setPickerRender] = useState(1);

  // get branding options
  const branding = useSelect((select) => {
    return select("ababil-player-pro/player").branding();
  });
  // save options
  const saveOptions = async () => {
    await dispatch("ababil-player-pro/player").saveOptions({
      branding,
    });
    wp.data.dispatch("core/notices").createNotice(
      "success", // Can be one of: success, info, warning, error.
      "Player branding saved.", // Text string to display.
      {
        type: "snackbar",
        isDismissible: true, // Whether the user can dismiss the notice.
        // Any actions the user can perform.
      }
    );
  };

  function onSelectLogo(image) {
    dispatch("ababil-player-pro/player").updateBranding("logo", image.url);
  }

  function onRemoveLogo() {
    dispatch("ababil-player-pro/player").updateBranding("logo", "");
  }

  return (
    <div className="ababil-player-pro__panel--branding">
      {type !== "audio" && (
        <p>
          {__(
            "Here you can select the global player branding This will apply to all players on the site.",
            "ababil-player-pro"
          )}
        </p>
      )}

      <MediaUploadCheck>
        <BaseControl className="editor-video-poster-control">
          {type !== "audio" && (
            <>
              <BaseControl.VisualLabel>
                <p>
                  {__("Logo Overlay", "ababil-player-pro")}{" "}
                  {!ababilPlayer?.isPremium && <ProBadge />}
                </p>
              </BaseControl.VisualLabel>
              <MediaUpload
                title={__("Select logo overlay image", "ababil-player-pro")}
                onSelect={onSelectLogo}
                allowedTypes={VIDEO_LOGO_ALLOWED_MEDIA_TYPES}
                render={({ open }) => (
                  <Button
                    className="ababil-setting__logo"
                    isSecondary
                    onClick={() => {
                      if (!ababilPlayer?.isPremium) {
                        dispatch("ababil-player-pro/player").setProModal(true);
                        return;
                      }
                      open();
                    }}
                    aria-describedby={`video-block__logo-image-description-${instanceId}`}
                  >
                    {!branding?.logo
                      ? __("Select", "ababil-player-pro")
                      : __("Replace", "ababil-player-pro")}
                  </Button>
                )}
              />
            </>
          )}

          <p id={`video-block__logo-image-description-${instanceId}`} hidden>
            {branding?.logo
              ? sprintf(
                  /* translators: %s: poster image URL. */
                  __("The current logo image url is %s", "ababil-player-pro"),
                  branding?.logo
                )
              : __(
                  "There is no logo image currently selected",
                  "ababil-player-pro"
                )}
          </p>
          {!!branding?.logo && (
            <Button onClick={onRemoveLogo} isTertiary>
              {__("Remove", "ababil-player-pro")}
            </Button>
          )}
        </BaseControl>
      </MediaUploadCheck>

      {!!branding?.logo && (
        <RangeControl
          label={__("Logo Max Width", "ababil-player-pro")}
          value={branding?.logo_width || 150}
          onChange={(width) =>
            dispatch("ababil-player-pro/player").updateBranding("logo_width", width)
          }
          min={1}
          max={400}
        />
      )}

      <ColorPicker
        color={branding?.color}
        onChangeComplete={(value) => {
          dispatch("ababil-player-pro/player").updateBranding("color", value.hex);
        }}
        key={pickerRender}
        disableAlpha
      />

      {branding?.color && (
        <BaseControl>
          <Button
            isSecondary
            onClick={() => {
              dispatch("ababil-player-pro/player").updateBranding(
                "color",
                ababilPlayer?.defaults?.color || "#00b3ff"
              );
              setPickerRender(pickerRender + 1);
            }}
          >
            {__("Reset Color", "ababil-player-pro")}
          </Button>
        </BaseControl>
      )}

      <Button isPrimary onClick={saveOptions}>
        {__("Save Branding", "ababil-player-pro")}
      </Button>
    </div>
  );
}

export default withNotices(PlayerSettings);

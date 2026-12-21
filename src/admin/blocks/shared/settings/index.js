/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
const {
  ToggleControl,
  SelectControl,
  BaseControl,
  Button,
  PanelRow,
  Icon,
  Flex,
} = wp.components;
const { dispatch } = wp.data;
import { isHLS } from "@/shared/util";

const { MediaUpload, MediaUploadCheck } = wp.blockEditor;
import ProBadge from "@/admin/blocks/shared/components/ProBadge";
import MutedPreviewOptions from "./MutedPreviewOptions";

const VIDEO_POSTER_ALLOWED_MEDIA_TYPES = ["image"];

const { useInstanceId } = wp.compose;

const VideoSettings = ({ setAttributes, attributes }) => {
  const { mutedPreview, autoplay, playsInline, preload, poster, mutedOverlay } =
    attributes;

  const instanceId = useInstanceId(VideoSettings);

  const videoPosterDescription = `video-block__poster-image-description-${instanceId}`;

  const getAutoplayHelp = (checked) => {
    return checked
      ? __(
          "Note: Autoplaying videos may cause usability issues for some visitors.",
          "ababil-player-pro"
        )
      : null;
  };

  const posterRecommended = () => {
    // if is hls and we've selected metadata or none, recommend a poster
    if (
      attributes?.src &&
      isHLS(attributes?.src) &&
      ["metadata", "none"].includes(preload)
    ) {
      return true;
    }

    return preload === "none" && !poster;
  };

  const toggleAttribute = (attribute) => {
    return (newValue) => {
      setAttributes({ [attribute]: newValue });
    };
  };

  // handle poster select
  function onSelectPoster(image) {
    setAttributes({ poster: image.url });
  }

  function onRemovePoster() {
    setAttributes({ poster: "" });
  }

  const mutedPreviewControls = () => {
    return (
      <>
        <ToggleControl
          label={
            <>
              {__("Muted Autoplay Preview", "ababil-player-pro")}{" "}
              {!ababilPlayer?.isPremium && <ProBadge />}
            </>
          }
          onChange={(value) => {
            if (!ababilPlayer?.isPremium) {
              dispatch("ababil-player-pro/player").setProModal(true);
              return;
            }
            setAttributes({
              mutedPreview: {
                ...mutedPreview,
                ...{ enabled: value },
              },
            });
          }}
          checked={mutedPreview?.enabled}
          className="ababil-setting__mutedPreview"
          help={__("Shows a muted preview of the video.", "ababil-player-pro")}
        />
        {!!mutedPreview?.enabled && !attributes?.video_id && (
          <PanelRow>
            <ToggleControl
              label={__("Muted Preview Captions", "ababil-player-pro")}
              onChange={(value) => {
                setAttributes({
                  mutedPreview: {
                    ...mutedPreview,
                    ...{ captions: value },
                  },
                });
              }}
              checked={mutedPreview?.captions}
              className="ababil-setting__mutedPreviewCaptions"
              help={__("Play captions during muted autoplay", "ababil-player-pro")}
            />
          </PanelRow>
        )}

        {!!mutedPreview.enabled && (
          <PanelRow>
            <ToggleControl
              label={
                <>
                  {__("Muted Preview Overlay", "ababil-player-pro")}{" "}
                  {!ababilPlayer?.isPremium && <ProBadge />}
                </>
              }
              onChange={(value) => {
                if (!ababilPlayer?.isPremium) {
                  dispatch("ababil-player-pro/player").setProModal(true);
                  return;
                }
                setAttributes({
                  mutedOverlay: {
                    ...mutedOverlay,
                    ...{ enabled: value },
                  },
                });
              }}
              checked={mutedOverlay?.enabled}
              className="ababil-setting__mutedOverlay"
              help={__(
                "Show an image over the top of the video either before or after the video.",
                "ababil-player-pro"
              )}
            />
          </PanelRow>
        )}
        {mutedOverlay?.enabled && mutedPreview?.enabled && (
          <MutedPreviewOptions
            attributes={attributes}
            setAttributes={setAttributes}
          />
        )}
      </>
    );
  };

  return (
    <>
      {!autoplay && mutedPreviewControls()}

      {!mutedPreview?.enabled && (
        <ToggleControl
          label={__("Autoplay", "ababil-player-pro")}
          className="ababil-setting__autoplay"
          onChange={toggleAttribute("autoplay")}
          checked={autoplay}
          help={getAutoplayHelp}
        />
      )}
      <PanelRow>
        <ToggleControl
          label={__("Play inline", "ababil-player-pro")}
          className="ababil-setting__playsInline"
          data-cy={"playsInline"}
          onChange={toggleAttribute("playsInline")}
          checked={playsInline}
          help={__(
            "On mobile browsers, play the video on the page instead of opening it up fullscreen.",
            "ababil-player-pro"
          )}
        />
      </PanelRow>
      {!attributes?.video_id && (
        <PanelRow>
          <SelectControl
            label={
              <Flex justify="flex-start" align="center" gap={1}>
                <div style={{ whiteSpace: "nowrap" }}>
                  {__("Performance Preference", "ababil-player-pro")}
                </div>
                <a
                  href="https://freelancer.ameerbaksh.in/help/"
                  target="_blank"
                  style={{ textDecoration: "none" }}
                >
                  <Icon icon="editor-help" />
                </a>
              </Flex>
            }
            className="ababil-setting__preload"
            value={preload}
            onChange={(value) => setAttributes({ preload: value })}
            help={
              posterRecommended() &&
              __(
                "A poster image is recommended for this setting.",
                "ababil-player-pro"
              )
            }
            options={[
              {
                value: "auto",
                label: __("Video Playback Speed", "ababil-player-pro"),
              },
              {
                value: "metadata",
                label: __("Page Load Speed", "ababil-player-pro"),
              },
              {
                value: "none",
                label: __("Page Load Speed (Extreme)", "ababil-player-pro"),
              },
            ]}
          />
        </PanelRow>
      )}
      <PanelRow>
        <MediaUploadCheck>
          <BaseControl className="editor-video-poster-control">
            <BaseControl.VisualLabel>
              {__("Poster image", "ababil-player-pro")}
            </BaseControl.VisualLabel>
            <MediaUpload
              title={__("Select poster image", "ababil-player-pro")}
              onSelect={onSelectPoster}
              allowedTypes={VIDEO_POSTER_ALLOWED_MEDIA_TYPES}
              render={({ open }) => (
                <Button
                  className="ababil-setting__poster"
                  isPrimary
                  onClick={open}
                  aria-describedby={videoPosterDescription}
                >
                  {!poster
                    ? __("Select", "ababil-player-pro")
                    : __("Replace", "ababil-player-pro")}
                </Button>
              )}
            />
            <p id={videoPosterDescription} hidden>
              {poster
                ? sprintf(
                    __("The current poster image url is %s", "ababil-player-pro"),
                    poster
                  )
                : __(
                    "There is no poster image currently selected",
                    "ababil-player-pro"
                  )}
            </p>
            {!!poster && (
              <Button
                onClick={onRemovePoster}
                className="ababil-setting__remove-poster"
                isTertiary
              >
                {__("Remove", "ababil-player-pro")}
              </Button>
            )}
          </BaseControl>
        </MediaUploadCheck>
      </PanelRow>
      <PanelRow>
        <div style={{ width: "100%", flex: 1 }}>
          <SelectControl
            label={__("Aspect Ratio", "ababil-player-pro")}
            value={attributes?.ratio}
            onChange={(value) => {
              setAttributes({ ratio: value });
            }}
            options={[
              { value: "original", label: __("Original", "ababil-player-pro") },
              { value: "1:1", label: __("Square - 1:1", "ababil-player-pro") },
              { value: "4:3", label: __("Standard - 4:3", "ababil-player-pro") },
              { value: "3:4", label: __("Portrait - 3:4", "ababil-player-pro") },
              { value: "3:2", label: __("Classic - 3:2", "ababil-player-pro") },
              {
                value: "2:3",
                label: __("Classic Portrait - 2:3", "ababil-player-pro"),
              },
              { value: "16:9", label: __("Wide - 16:9", "ababil-player-pro") },
              { value: "9:16", label: __("Tall - 9:16", "ababil-player-pro") },
            ]}
          />
        </div>
      </PanelRow>
    </>
  );
};

export default VideoSettings;

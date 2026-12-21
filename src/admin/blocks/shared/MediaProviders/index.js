import { useState } from "@wordpress/element";
import { useDispatch } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";
import { store as noticesStore } from "@wordpress/notices";
import { __ } from "@wordpress/i18n";
import ProvidersPlaceholder from "../ProvidersPlaceholder";
import providerIcons from "../ProvidersPlaceholder/icons";

/**
 * MediaProviders component for handling common video operations
 *
 * @param {Object} props Component props
 * @param {Function} props.onSyncedMediaCreated Callback when synced video is created
 * @param {Function} props.onSelect Callback when provider is selected
 * @param {Function} props.onSelectMedia Callback when existing media is selected
 * @param {boolean} props.sync Whether to sync media to media hub
 */
const MediaProviders = ({
  onSyncedMediaCreated,
  onSelect,
  onSelectMedia,
  sync = false,
}) => {
  const { saveEntityRecord } = useDispatch(coreStore);
  const { createErrorNotice } = useDispatch(noticesStore);
  const [saving, setSaving] = useState(false);

  const providers = [
    {
      id: "self-hosted",
      name: __("Video", "ababil-player-pro"),
      icon: providerIcons?.video,
      premium: false,
      hasAccess: true,
    },
    {
      id: "youtube",
      name: __("YouTube", "ababil-player-pro"),
      icon: providerIcons?.youtube,
      premium: false,
      hasAccess: true,
    },
    {
      id: "vimeo",
      name: __("Vimeo", "ababil-player-pro"),
      icon: providerIcons?.vimeo,
      premium: false,
      hasAccess: true,
    },
    {
      id: "audio",
      name: __("Audio", "ababil-player-pro"),
      icon: providerIcons?.audio,
      premium: false,
      hasAccess: true,
    },
    {
      id: "bunny",
      name: __("Bunny.net", "ababil-player-pro"),
      icon: providerIcons?.bunny,
      premium: true,
      hasAccess: !!ababilPlayer?.isPremium,
    },
  ];

  // Create a video with media hub sync
  const createSyncedVideo = async (provider) => {
    if (saving) return;
    try {
      setSaving(true);
      const { id } = await saveEntityRecord(
        "postType",
        "ababil_video",
        {
          status: "publish",
          content: `<!-- wp:ababil-player-pro/reusable-edit -->
            <div class="wp-block-ababil-player-pro-reusable-edit"><!-- wp:ababil-player-pro/${provider} /--></div>
            <!-- /wp:ababil-player-pro/reusable-edit -->`,
        },
        { throwOnError: true }
      );

      if (onSyncedMediaCreated) {
        onSyncedMediaCreated(id);
      }
    } catch (e) {
      createErrorNotice(
        e?.message || __("Something went wrong", "ababil-player-pro")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleProviderSelect = (provider) => {
    if (sync) {
      createSyncedVideo(provider);
    } else {
      onSelect(provider);
    }
  };

  return (
    <ProvidersPlaceholder
      loading={saving}
      onSelect={handleProviderSelect}
      onSelectMedia={onSelectMedia}
      providers={providers}
    />
  );
};

export default MediaProviders;

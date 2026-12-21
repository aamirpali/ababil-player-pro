import { store as coreStore } from "@wordpress/core-data";
import { dispatch } from "@wordpress/data";
import { __ } from "@wordpress/i18n";

dispatch(coreStore).addEntities([
  {
    name: "preset",
    kind: "ababil-player-pro",
    label: __("Presets", "ababil-player-pro"),
    baseURL: "ababil-player-pro/v1/preset",
    baseURLParams: { context: "edit" },
  },
  {
    name: "audio-preset",
    kind: "ababil-player-pro",
    label: __("Audio Presets", "ababil-player-pro"),
    baseURL: "ababil-player-pro/v1/audio-preset",
    baseURLParams: { context: "edit" },
  },
  {
    name: "webhook",
    kind: "ababil-player-pro",
    label: __("Webhook", "ababil-player-pro"),
    baseURL: "ababil-player-pro/v1/webhook",
    baseURLParams: { context: "edit" },
  },
]);

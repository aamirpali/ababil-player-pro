const { withSelect } = wp.data;

export default function (props) {
  return withSelect((select) => {
    return {
      branding: select("ababil-player-pro/player").branding(),
      loading: select("ababil-player-pro/player").isResolving("getAudioPresets"),
      presets: select("ababil-player-pro/player").getAudioPresets(),
      defaultPreset: select("ababil-player-pro/player").getDefaultAudioPreset(),
    };
  });
}

export default () => {
  const videoUrlField = jQuery(
      `#learndash-lesson-display-content-settings_lesson_video_url,
      #learndash-topic-display-content-settings_lesson_video_url`
    ),
    hideSettings = jQuery(
      `#learndash-lesson-display-content-settings_lesson_video_url_field,
      #learndash-lesson-display-content-settings_lesson_video_focus_pause_field,
      #learndash-lesson-display-content-settings_lesson_video_auto_start_field,
      #learndash-lesson-display-content-settings_lesson_video_show_controls_field,
      #learndash-lesson-display-content-settings_lesson_video_track_time_field,

      #learndash-topic-display-content-settings_lesson_video_url_field,
      #learndash-topic-display-content-settings_lesson_video_focus_pause_field,
      #learndash-topic-display-content-settings_lesson_video_auto_start_field,
      #learndash-topic-display-content-settings_lesson_video_show_controls_field,
      #learndash-topic-display-content-settings_lesson_video_track_time_field`
    ),
    ababilToggle = jQuery(
      `#learndash-lesson-display-content-settings_lesson_use_ababil_video,
      #learndash-topic-display-content-settings_lesson_use_ababil_video`
    );

  const checkURL = () => {
    let video_url = videoUrlField.val();

    if (video_url.includes("(ababil")) {
      hideSettings.hide();
      ababilToggle.prop("checked", true);
    }
  };

  checkURL();

  ababilToggle.on("change", () => {
    if (ababilToggle.prop("checked")) {
      videoUrlField.val("(ababil)");
      hideSettings.hide();
    } else {
      hideSettings.show();
      if (videoUrlField.val().includes("(ababil")) {
        videoUrlField.val("");
      }
    }
  });
};

/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { registerBlockVariation } from "@wordpress/blocks";
import { image as icon } from "@wordpress/icons";

/**
 * Register the popup cover trigger variation for the core cover block
 */
registerBlockVariation("core/cover", {
  icon: icon,
  name: "ababil-player-pro/popup-cover-trigger",
  title: __("Image", "ababil-player-pro"),
  description: __("Opens the popup when image is clicked.", "ababil-player-pro"),
  scope: [], // we leave it empty so it can only be inserted programmatically.
  attributes: {
    className: "ababil-popup-cover-trigger",
  },
  isActive: ["className"],
});

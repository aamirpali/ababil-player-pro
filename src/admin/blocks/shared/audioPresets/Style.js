/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import {
  ToggleControl,
  BaseControl,
  RangeControl,
  Flex,
} from "@wordpress/components";
import ColorPopup from "../components/ColorPopup";
import "./Style.scss";

export default function AudioStyle({ state, updateState, className }) {
  return (
    <div className={className}>
      <BaseControl>
        <h3>{__("Style", "ababil-player-pro")}</h3>
      </BaseControl>
      <BaseControl>
        <RangeControl
          label={__("Round Corners", "ababil-player-pro")}
          help={__("Player border radius size.", "ababil-player-pro")}
          value={state?.border_radius || 0}
          onChange={(border_radius) => updateState({ border_radius })}
          min={0}
          max={25}
          className="ababil-audio-style__range"
        />
      </BaseControl>

      <BaseControl>
        <Flex>
          <BaseControl.VisualLabel>
            <p>{__("Background Color", "ababil-player-pro")}</p>
          </BaseControl.VisualLabel>

          <ColorPopup
            color={state?.background_color || "#000000"}
            setColor={(value) => {
              updateState({ background_color: value.hex });
            }}
          />
        </Flex>
      </BaseControl>
      <BaseControl>
        <Flex>
          <BaseControl.VisualLabel>
            <p>{__("Control Color", "ababil-player-pro")}</p>
          </BaseControl.VisualLabel>

          <ColorPopup
            color={state?.control_color || "#000000"}
            setColor={(value) => {
              updateState({ control_color: value.hex });
            }}
          />
        </Flex>
      </BaseControl>
    </div>
  );
}

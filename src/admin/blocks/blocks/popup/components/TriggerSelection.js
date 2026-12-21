import { __ } from "@wordpress/i18n";
import ProBadge from "../../../shared/components/ProBadge";
import "./TriggerSelection.scss";

const TriggerSelection = ({ triggerType, onTriggerTypeSelect }) => {
  return (
    <div className="ababil-trigger-selection">
      <div
        className={`ababil-trigger-selection__card ${triggerType === "image" ? "is-active" : ""}`}
        onClick={() => onTriggerTypeSelect("image")}
      >
        <div className="ababil-trigger-selection__icon">
          <span className="dashicons dashicons-format-image"></span>
        </div>
        <div className="ababil-trigger-selection__label">
          {__("Image", "ababil-player-pro")}
        </div>
        <div className="ababil-trigger-selection__description">
          {__("Image thumbnail trigger", "ababil-player-pro")}
        </div>
      </div>

      <div
        className={`ababil-trigger-selection__card ${triggerType === "button" ? "is-active" : ""}`}
        onClick={() => onTriggerTypeSelect("button")}
      >
        <div className="ababil-trigger-selection__icon">
          <span className="dashicons dashicons-button"></span>
        </div>
        <div className="ababil-trigger-selection__label">
          {__("Button", "ababil-player-pro")}
        </div>
        <div className="ababil-trigger-selection__description">
          {__("Simple button trigger", "ababil-player-pro")}
        </div>
      </div>

      <div
        className={`ababil-trigger-selection__card ${triggerType === "custom" ? "is-active" : ""}`}
        onClick={() => onTriggerTypeSelect("custom")}
      >
        {!ababilPlayer?.hasRequiredProVersion?.popups && (
          <div className="ababil-trigger-selection__pro-badge">
            <ProBadge />
          </div>
        )}
        <div className="ababil-trigger-selection__icon">
          <span className="dashicons dashicons-edit"></span>
        </div>
        <div className="ababil-trigger-selection__label">
          {__("Custom", "ababil-player-pro")}
        </div>
        <div className="ababil-trigger-selection__description">
          {__("Create your own trigger", "ababil-player-pro")}
        </div>
      </div>
    </div>
  );
};

export default TriggerSelection;

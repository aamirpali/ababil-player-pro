import "./ProgressOverlay.scss";
import ProgressBar from "./ProgressBar";

export default ({ progress }) => {
  return (
    <div className="ababil-progress-overlay">
      <ProgressBar
        progress={progress}
        className="ababil-progress-overlay__bar"
      />
    </div>
  );
};

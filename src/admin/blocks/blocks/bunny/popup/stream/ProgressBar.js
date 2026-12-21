import "./ProgressBar.scss";

export default ({ className, progress }) => {
  return (
    <div className={className}>
      <div
        className="ababil-progress-bar__fill"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  );
};

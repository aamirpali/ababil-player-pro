const { Icon } = wp.components;
import "./BackButton.scss";

export default ({ children, onClick }) => {
  return (
    <span
      onClick={onClick}
      className="ababil-stream-back"
    >
      <Icon
        className="ababil-stream-back__icon"
        icon="arrow-left-alt"
        size={14}
      />
      <span>{children}</span>
    </span>
  );
};

import "./ThumbTemplate.scss";

export default (props) => {
  const { thumbnail, title, footer, badge, before, after } = props;
  return (
    <div
      {...props}
      className={`ababil-thumb ${props.className || ''}`}
    >
      {!!before && before}

      {!!thumbnail && thumbnail}

      <div className="ababil-thumb__content">
        {!!badge && (
          <div className="ababil-thumb__badge">
            {badge}
          </div>
        )}

        {!!title && (
          <span className="ababil-thumb__title">
            {title}
          </span>
        )}

        {!!footer && (
          <div className="ababil-thumb__footer">
            {footer}
          </div>
        )}
      </div>

      {!!after && after}
    </div>
  );
};

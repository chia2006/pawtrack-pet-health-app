import { Link } from "react-router-dom";

import { Icon } from "../Icon/Icon";

import "./EmptyState.css";

// Friendly "nothing here yet" box with one button to add something
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionTo,
  children,
}) {
  return (
    <section className="card empty-state">
      <span className="empty-state__icon">
        <Icon name={icon} size={28} strokeWidth={1.75} />
      </span>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
      {actionTo && (
        <Link to={actionTo} className="button button--primary">
          <Icon name="plus" size={16} />
          {actionLabel}
        </Link>
      )}
      {children}
    </section>
  );
}

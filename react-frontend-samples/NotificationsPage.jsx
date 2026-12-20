import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { EmptyState } from "../components/EmptyState/EmptyState";
import { Icon } from "../components/Icon/Icon";
import { useNotifications } from "../hooks/useNotifications";
import { formatWhen, isToday } from "../utils/notifications";

import "./NotificationsPage.css";

export function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    markRead,
    markAllRead,
    dismiss,
  } = useNotifications();
  const [filter, setFilter] = useState("all"); // "all" or "unread"

  if (isLoading) {
    return <p className="muted">Loading notifications…</p>;
  }

  if (error) {
    return (
      <p className="alert alert--error">
        Couldn't load notifications: {getErrorMessage(error)}
      </p>
    );
  }

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon="inbox"
        title="You're all caught up"
        description="Reminders for medications, meals, vet appointments and updates about your pets will show up here."
      >
        <Link to="/settings/notifications" className="button">
          Choose what to be reminded about
        </Link>
      </EmptyState>
    );
  }

  const shown =
    filter === "unread"
      ? notifications.filter((item) => !item.isRead)
      : notifications;
  const today = shown.filter((item) => isToday(item.date));
  const earlier = shown.filter((item) => !isToday(item.date));

  function handleOpen(item) {
    markRead(item.id);
    navigate(item.link);
  }

  return (
    <div className="notifications-page">
      <div className="notifications-page__toolbar">
        <div className="notifications-page__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={filter === "all" ? "is-active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "unread"}
            className={filter === "unread" ? "is-active" : ""}
            onClick={() => setFilter("unread")}
          >
            Unread{unreadCount > 0 && ` (${unreadCount})`}
          </button>
        </div>

        <button
          type="button"
          className="button button--small"
          onClick={markAllRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="card muted notifications-page__none">
          No unread notifications.
        </p>
      ) : (
        <>
          <NotificationGroup
            title="Today"
            items={today}
            onOpen={handleOpen}
            onDismiss={dismiss}
          />
          <NotificationGroup
            title="Earlier"
            items={earlier}
            onOpen={handleOpen}
            onDismiss={dismiss}
          />
        </>
      )}

      <p className="muted notifications-page__footnote">
        Choose which reminders you get in{" "}
        <Link to="/settings/notifications">Settings → Notifications</Link>.
      </p>
    </div>
  );
}

function NotificationGroup({ title, items, onOpen, onDismiss }) {
  if (items.length === 0) return null;

  return (
    <section className="card notifications-page__group">
      <h2 className="notifications-page__group-title">{title}</h2>
      <ul className="notifications-page__list">
        {items.map((item) => (
          <li
            key={item.id}
            className={`notification${item.isRead ? "" : " notification--unread"}`}
          >
            <button
              type="button"
              className="notification__main"
              onClick={() => onOpen(item)}
            >
              <span
                className={`notification__icon notification__icon--${item.type}`}
              >
                <Icon name={item.icon} size={18} />
              </span>
              <span className="notification__text">
                <strong>{item.title}</strong>
                <span className="muted">{item.message}</span>
              </span>
              <span className="notification__meta">
                {item.timeLabel && isToday(item.date)
                  ? item.timeLabel
                  : formatWhen(item.date)}
                {!item.isRead && (
                  <span className="notification__dot" aria-label="Unread" />
                )}
              </span>
            </button>
            <button
              type="button"
              className="notification__dismiss"
              onClick={() => onDismiss(item.id)}
              aria-label={`Dismiss: ${item.title}`}
              title="Dismiss"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

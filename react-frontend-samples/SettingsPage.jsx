import { NavLink, Outlet } from "react-router-dom";

import { Icon } from "../components/Icon/Icon";

import "./SettingsPage.css";

// The Settings sub-pages. Each one has its own URL, e.g. /settings/profile,
// and is shown in the <Outlet /> on the right.
const SETTINGS_SECTIONS = [
  { to: "profile", label: "Profile", icon: "user", hint: "Name and email" },
  {
    to: "preferences",
    label: "Preferences",
    icon: "sliders",
    hint: "Theme and units",
  },
  {
    to: "notifications",
    label: "Notifications",
    icon: "bell",
    hint: "Reminders",
  },
  // Household is turned off: the group decided there isn't time to build sharing (user story US16). Uncomment to bring it back.
  // {
  //   to: "household",
  //   label: "Household",
  //   icon: "users",
  //   hint: "Family and pet sitters",
  // },
  {
    to: "account",
    label: "Account & security",
    icon: "lock",
    hint: "Password and log out",
  },
];

export function SettingsPage() {
  return (
    <div className="settings-page">
      <nav className="card settings-page__nav" aria-label="Settings sections">
        {SETTINGS_SECTIONS.map((section) => (
          <NavLink key={section.to} to={section.to}>
            <Icon name={section.icon} size={18} />
            <span>
              <span className="settings-page__nav-label">{section.label}</span>
              <span className="settings-page__nav-hint">{section.hint}</span>
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="settings-page__content">
        <Outlet />
      </div>
    </div>
  );
}

import { useState } from "react";

import { Toggle } from "../../components/Toggle/Toggle";
import { loadPreferences, savePreferences } from "../../utils/preferences";

const REMINDER_TYPES = [
  {
    key: "medication",
    label: "Medication reminders",
    description: "Before each dose, and when it's due",
  },
  {
    key: "meals",
    label: "Feeding reminders",
    description: "Before each meal, and at meal time",
  },
  {
    key: "appointments",
    label: "Vet appointments",
    description: "The day before, on the day, and just before it starts",
  },
];

// In-app (bell) only: email and browser notifications were never built, so
// they're hidden to keep the site consistent. Uncomment to bring them back.
// const CHANNELS = [
//   { key: "email", label: "Email", description: "Sent to your account email" },
//   {
//     key: "browser",
//     label: "Browser notifications",
//     description: "Pop-ups while PawTrack is open",
//   },
// ];

const REMINDER_TIMES = [5, 10, 15, 30, 60];

// Settings → Notifications: which reminders you want and how early.
// Reminders show under the bell. Preferences are saved in this browser.
export function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState(loadPreferences);

  function save(updated) {
    setPreferences(updated);
    savePreferences(updated);
  }

  function handleToggle(key, isOn) {
    save({
      ...preferences,
      notifications: { ...preferences.notifications, [key]: isOn },
    });
  }

  function handleReminderTimeChange(event) {
    save({ ...preferences, reminderMinutes: Number(event.target.value) });
  }

  return (
    <>
      <p className="alert alert--info">
        Reminders show in Notifications, under the bell at the top of the page.
        Choose which ones you want and how early to be reminded.
      </p>

      <section className="card">
        <div className="card__header">
          <h2>What to remind me about</h2>
        </div>
        {REMINDER_TYPES.map((type) => (
          <Toggle
            key={type.key}
            id={`notify-${type.key}`}
            label={type.label}
            description={type.description}
            isOn={preferences.notifications[type.key]}
            onChange={(isOn) => handleToggle(type.key, isOn)}
          />
        ))}

        <div className="field settings-inline-field">
          <label htmlFor="reminder-minutes">Remind me</label>
          <select
            id="reminder-minutes"
            value={preferences.reminderMinutes}
            onChange={handleReminderTimeChange}
          >
            {REMINDER_TIMES.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes before
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="card">
        <div className="card__header">
          <h2>How to reach me</h2>
        </div>
        <Toggle
          id="notify-in-app"
          label="In-app"
          description="Always on: shown under the bell icon"
          isOn
          isDisabled
        />
        {/* Email and browser toggles hidden: in-app (bell) only for now.
        {CHANNELS.map((channel) => (
          <Toggle
            key={channel.key}
            id={`notify-${channel.key}`}
            label={channel.label}
            description={channel.description}
            isOn={preferences.notifications[channel.key]}
            onChange={(isOn) => handleToggle(channel.key, isOn)}
          />
        ))}
        */}
      </section>
    </>
  );
}

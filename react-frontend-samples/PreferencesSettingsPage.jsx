import { useState } from "react";

import {
  applyTheme,
  loadPreferences,
  savePreferences,
} from "../../utils/preferences";

import "./PreferencesSettingsPage.css";

const THEME_OPTIONS = [
  { value: "light", label: "Light", hint: "The default teal and white" },
  { value: "dark", label: "Dark", hint: "Easier on the eyes at night" },
  { value: "system", label: "Match my device", hint: "Follows your computer" },
];

const WEIGHT_OPTIONS = [
  { value: "kg", label: "Kilograms (kg)" },
  { value: "lb", label: "Pounds (lb)" },
];

// Settings → Preferences: colour theme and weight units.
// Changes apply straight away and are saved in this browser.
export function PreferencesSettingsPage() {
  const [preferences, setPreferences] = useState(loadPreferences);

  function updatePreference(key, value) {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    savePreferences(updated);
  }

  function handleThemeChange(event) {
    updatePreference("theme", event.target.value);
    applyTheme(event.target.value);
  }

  function handleWeightUnitChange(event) {
    updatePreference("weightUnit", event.target.value);
  }

  return (
    <>
      <section className="card">
        <div className="card__header">
          <h2>Appearance</h2>
        </div>
        <fieldset className="preferences__options">
          <legend className="muted">Choose how PawTrack looks.</legend>
          {THEME_OPTIONS.map((option) => (
            <label key={option.value} className="preferences__option">
              <input
                type="radio"
                name="theme"
                value={option.value}
                checked={preferences.theme === option.value}
                onChange={handleThemeChange}
              />
              <span
                className={`preferences__swatch preferences__swatch--${option.value}`}
                aria-hidden="true"
              ></span>
              <span className="preferences__option-label">{option.label}</span>
              <span className="muted">{option.hint}</span>
            </label>
          ))}
        </fieldset>
      </section>

      <section className="card">
        <div className="card__header">
          <h2>Units</h2>
        </div>
        <fieldset className="preferences__options preferences__options--compact">
          <legend className="muted">
            Used for pet weights across the app.
          </legend>
          {WEIGHT_OPTIONS.map((option) => (
            <label key={option.value} className="preferences__option">
              <input
                type="radio"
                name="weightUnit"
                value={option.value}
                checked={preferences.weightUnit === option.value}
                onChange={handleWeightUnitChange}
              />
              <span className="preferences__option-label">{option.label}</span>
            </label>
          ))}
        </fieldset>
      </section>

      <p className="muted">Changes save automatically on this device.</p>
    </>
  );
}

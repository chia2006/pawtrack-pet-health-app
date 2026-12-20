// Preferences that only affect this browser (theme, units, notification choices).
// They're saved in localStorage, so they stay after a refresh.

const STORAGE_KEY = "preferences";

export const DEFAULT_PREFERENCES = {
  theme: "light", // "light", "dark" or "system"
  weightUnit: "kg", // "kg" or "lb"
  reminderMinutes: 10,
  notifications: {
    medication: true,
    meals: true,
    appointments: true,
    // In-app (bell) only: email and browser notifications are hidden.
    // email: false,
    // browser: false,
  },
};

export function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      notifications: {
        ...DEFAULT_PREFERENCES.notifications,
        ...saved.notifications,
      },
    };
  } catch {
    // Storage blocked or the saved value is broken: use the defaults
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Storage blocked (e.g. private window): the change still applies until refresh
  }
}

// Sets the colour theme on the <html> element; index.css does the rest.
// "system" removes the attribute so the operating system's setting decides.
export function applyTheme(theme) {
  if (theme === "system") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }
}

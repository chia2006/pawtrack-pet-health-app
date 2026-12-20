// Pages the top-bar search can find. `keywords` are other words people
// might type for the same page (e.g. "meds" for Medications).
export const SEARCH_PAGES = [
  {
    to: "/",
    label: "Dashboard",
    icon: "dashboard",
    keywords: ["home", "today", "overview"],
  },
  {
    to: "/pets",
    label: "My Pets",
    icon: "paw",
    keywords: ["pets", "pet", "animals"],
  },
  {
    to: "/pets/new",
    label: "Add Pet",
    icon: "plus",
    section: "My Pets",
    keywords: ["new pet", "add animal"],
  },
  {
    to: "/health",
    label: "Health Log",
    icon: "health",
    keywords: ["health", "vet", "symptoms", "weight", "vaccinations"],
  },
  {
    to: "/medications",
    label: "Medications",
    icon: "pill",
    keywords: ["meds", "medicine", "pills", "doses", "flea", "worming"],
  },
  {
    to: "/meal-plans",
    label: "Meal Plans",
    icon: "meal",
    keywords: ["meals", "food", "feeding", "diet"],
  },
  {
    to: "/appointments",
    label: "Vet Appointments",
    icon: "calendar",
    keywords: ["vet", "visits", "vaccinations", "calendar"],
  },
  {
    to: "/notifications",
    label: "Notifications",
    icon: "bell",
    keywords: ["alerts", "reminders", "inbox"],
  },
  {
    to: "/settings/profile",
    label: "Settings",
    icon: "settings",
    keywords: ["options"],
  },
  {
    to: "/settings/profile",
    label: "Profile",
    icon: "user",
    section: "Settings",
    keywords: ["name", "email", "edit profile"],
  },
  {
    to: "/settings/preferences",
    label: "Preferences",
    icon: "sliders",
    section: "Settings",
    keywords: ["theme", "dark mode", "units", "kg", "lb"],
  },
  {
    to: "/settings/notifications",
    label: "Notification settings",
    icon: "bell",
    section: "Settings",
    keywords: ["reminder settings"],
  },
  // Household is turned off: the group decided there isn't time to build sharing (user story US16). Uncomment to bring it back.
  // {
  //   to: "/settings/household",
  //   label: "Household",
  //   icon: "users",
  //   section: "Settings",
  //   keywords: ["family", "pet sitter"],
  // },
  {
    to: "/settings/account",
    label: "Account",
    icon: "lock",
    section: "Settings",
    keywords: [
      "password",
      "change password",
      "log out",
      "logout",
      "delete account",
    ],
  },
];

// Lower case, no extra spaces, so "  My pets " matches "My Pets"
function normalise(text) {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

// True if any word in `text` starts with what's typed ("pl" -> "Meal Plans")
function hasWordStartingWith(text, typed) {
  return ` ${normalise(text)}`.includes(` ${typed}`);
}

// Pages matching what's typed, best matches first:
// 1. the name starts with it, 2. a word in the name starts with it,
// 3. a keyword starts with it, 4. the name contains it (3+ letters).
// The user's own pets, as search entries that open each pet's profile
function petsAsPages(pets) {
  return pets.map((pet) => ({
    to: `/pets/${pet.id}`,
    label: pet.name,
    icon: "paw",
    section: "Your pet",
    keywords: pet.breed ? [pet.breed] : [],
  }));
}

export function searchPages(query, pets = [], limit = 6) {
  const typed = normalise(query);
  if (!typed) return [];

  const scored = [];
  // Pets go first, so a pet's name beats a page with a similar name
  for (const page of [...petsAsPages(pets), ...SEARCH_PAGES]) {
    const label = normalise(page.label);
    let score = null;
    if (label.startsWith(typed)) score = 0;
    else if (hasWordStartingWith(label, typed)) score = 1;
    else if (page.keywords.some((word) => hasWordStartingWith(word, typed))) {
      score = 2;
    } else if (typed.length >= 3 && label.includes(typed)) score = 3;
    if (score !== null) scored.push({ page, score });
  }

  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ page }) => page);
}

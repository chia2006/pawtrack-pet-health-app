// Works out which notifications to show, from data the app already has.
//
// There's no notifications table in the backend, so instead of storing
// notifications we build them each time from the user's pets, medications,
// meal plans and vet appointments. Whether each one has been read or
// dismissed is saved in this browser.
//
// Every notification has a stable `id`, so the same reminder always gets the
// same id and its read/dismissed state isn't lost when the list is rebuilt.

import { formatAppointmentTime, getAppointmentReminders } from "./appointments";
import { getIrishTodayDate, sortMealsByTime } from "./mealPlans";
import { formatDose } from "./medications";

const DAY_MS = 24 * 60 * 60 * 1000;
const NEW_PET_DAYS = 7; // "X was added" shows for a week
const BIRTHDAY_DAYS_AHEAD = 7; // birthday reminders start a week before

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

// Midnight today in the user's own time zone (not UTC), so "today" matches
// the date on their clock
export function startOfToday(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// "2026-11-26" -> a local Date at midnight. new Date("2026-11-26") would be
// UTC midnight, which can be the day before in some time zones.
function parseDate(isoDate) {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function daysBetween(from, to) {
  return Math.round((startOfToday(to) - startOfToday(from)) / DAY_MS);
}

// The pet's next birthday on or after today. A 29 February birthday is
// celebrated on 28 February in years without a 29th.
function nextBirthday(birthDate, today) {
  const born = parseDate(birthDate);
  for (const year of [today.getFullYear(), today.getFullYear() + 1]) {
    const lastDay = new Date(year, born.getMonth() + 1, 0).getDate();
    const date = new Date(
      year,
      born.getMonth(),
      Math.min(born.getDate(), lastDay),
    );
    if (date >= today) return date;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Pet notifications (work now: pets come from the backend)
// ---------------------------------------------------------------------------

function petNotifications(pet, extras, today) {
  const results = [];

  // New pet, for the first week after it was added
  if (pet.created_at) {
    const added = new Date(pet.created_at);
    if (daysBetween(added, today) < NEW_PET_DAYS) {
      results.push({
        id: `pet-added-${pet.id}`,
        type: "pet",
        icon: "paw",
        title: `${pet.name} was added`,
        message: "Their profile is ready. Next, add any medications they take.",
        date: added,
        petId: pet.id,
        link: `/pets/${pet.id}`,
      });
    }
  }

  // Birthday, only when the exact birthday is known (not an estimated age)
  if (pet.birth_date && extras.exact_birthday) {
    const birthday = nextBirthday(pet.birth_date, today);
    const daysAway = birthday ? daysBetween(today, birthday) : null;
    if (daysAway !== null && daysAway <= BIRTHDAY_DAYS_AHEAD) {
      const turning =
        birthday.getFullYear() - parseDate(pet.birth_date).getFullYear();
      let when = `in ${daysAway} days`;
      if (daysAway === 0) when = "today";
      if (daysAway === 1) when = "tomorrow";
      results.push({
        // The year is in the id, so next year's birthday is a new notification
        id: `birthday-${pet.id}-${birthday.getFullYear()}`,
        type: "birthday",
        icon: "sparkles",
        title: `${pet.name} turns ${turning} ${when}`,
        message:
          daysAway === 0
            ? "Happy birthday! 🎂"
            : `Their birthday is on ${birthday.toLocaleDateString("en-IE", { day: "numeric", month: "long" })}.`,
        date: today,
        petId: pet.id,
        link: `/pets/${pet.id}`,
      });
    }
  }

  // Missing details that are useful in an emergency
  const missing = [];
  if (!extras.vet_name && !extras.vet_phone) missing.push("vet details");
  if (!extras.microchip) missing.push("microchip number");
  if (!pet.birth_date) missing.push("age");
  if (missing.length > 0) {
    results.push({
      id: `pet-details-${pet.id}`,
      type: "tip",
      icon: "pencil",
      title: `Finish ${pet.name}'s profile`,
      message: `Add their ${joinWords(missing)} so it's to hand if you ever need it.`,
      date: null, // not tied to a date; shows under "Earlier"
      petId: pet.id,
      link: `/pets/${pet.id}/edit`,
    });
  }

  return results;
}

// ["a", "b", "c"] -> "a, b and c"
function joinWords(words) {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

// ---------------------------------------------------------------------------
// Timed reminders
// Medication doses, meals and appointments each have a time. A reminder
// appears under the bell `reminderMinutes` before that time (chosen in
// Settings → Notifications), and stays until the dose is given, the meal is
// fed, or the end of the day.
// ---------------------------------------------------------------------------

const MINUTE_MS = 60 * 1000;

// "08:00" on the given day -> a local Date
function atTime(day, hhmm) {
  const [hours, minutes] = String(hhmm).split(":").map(Number);
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    hours || 0,
    minutes || 0,
  );
}

// "8:00" or "08:00:00" -> "08:00" (24-hour)
function formatTime(hhmm) {
  const [hours, minutes] = String(hhmm).split(":");
  return `${String(Number(hours)).padStart(2, "0")}:${minutes}`;
}

// Where a timed event is compared to now:
// null = too early to remind, "soon" = within the reminder window, "due" = time reached
function reminderStage(at, now, reminderMinutes) {
  if (now < at - reminderMinutes * MINUTE_MS) return null;
  return now < at ? "soon" : "due";
}

function minutesUntil(at, now) {
  const minutes = Math.ceil((at - now) / MINUTE_MS);
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}

// ---------------------------------------------------------------------------
// Medication notifications (medications come from /pets/medications/,
// given doses from /pets/medication-ticks/)
// The backend calls how-often "schedule"; older code called it "frequency",
// so both are accepted.
// ---------------------------------------------------------------------------

// Dose times used when a medication has none saved (same as the Medications page)
const DEFAULT_TIMES_BY_FREQ = {
  once_daily: ["08:00"],
  twice_daily: ["08:00", "20:00"],
  three_times_daily: ["08:00", "14:00", "20:00"],
  weekly: ["09:00"],
  monthly: ["09:00"],
  as_needed: [],
};

function getFrequency(medication) {
  return medication.frequency ?? medication.schedule;
}

function getDoseTimes(medication) {
  if (getFrequency(medication) === "as_needed") return [];
  if (Array.isArray(medication.times) && medication.times.length > 0) {
    return [...medication.times].sort();
  }
  return DEFAULT_TIMES_BY_FREQ[getFrequency(medication)] ?? ["08:00"];
}

// Is a dose due on `day` for this medication?
function isDueOn(medication, day) {
  const start = parseDate(medication.start_date);
  if (day < start) return false;
  if (medication.end_date && day > parseDate(medication.end_date)) return false;

  switch (getFrequency(medication)) {
    case "once_daily":
    case "twice_daily":
    case "three_times_daily":
      return true;
    case "weekly":
      return day.getDay() === start.getDay();
    case "monthly": {
      // Same day of the month as the start date; a course that started on
      // the 31st is due on the last day of shorter months
      const lastDay = new Date(
        day.getFullYear(),
        day.getMonth() + 1,
        0,
      ).getDate();
      return day.getDate() === Math.min(start.getDate(), lastDay);
    }
    default:
      return false; // "as_needed" has no schedule
  }
}

function medicationNotifications({
  medication,
  petName,
  medicationTicks,
  todayKey,
  today,
  now,
  reminderMinutes,
}) {
  const results = [];
  const dose = formatDose(medication);
  const label = dose ? `${medication.name} (${dose})` : medication.name;

  // One reminder per dose time, unless reminders are off for this medication
  if (medication.reminder_enabled !== false && isDueOn(medication, today)) {
    getDoseTimes(medication).forEach((time, doseIndex) => {
      const isGiven = medicationTicks.some(
        (tick) =>
          Number(tick.medication_id) === Number(medication.id) &&
          tick.date === todayKey &&
          Number(tick.dose_index) === doseIndex &&
          tick.is_given,
      );
      if (isGiven) return;

      const at = atTime(today, time);
      const stage = reminderStage(at, now, reminderMinutes);
      if (!stage) return;

      results.push({
        // Date and dose number are in the id, so each dose is its own reminder
        id: `med-dose-${medication.id}-${todayKey}-${doseIndex}`,
        type: "medication",
        icon: "pill",
        title:
          stage === "soon"
            ? `${petName}'s ${medication.name} in ${minutesUntil(at, now)}`
            : `${petName}'s ${medication.name} is due`,
        message: `${label} at ${formatTime(time)}. Tick it off on the dashboard once given.`,
        date: at,
        timeLabel: formatTime(time),
        petId: Number(medication.pet_id),
        link: "/medications",
      });
    });
  }

  if (medication.end_date) {
    const daysLeft = daysBetween(today, parseDate(medication.end_date));
    if (daysLeft === 0 || daysLeft === 1) {
      results.push({
        id: `med-ending-${medication.id}`,
        type: "medication",
        icon: "pill",
        title: `${petName}'s ${medication.name} course ends ${daysLeft === 0 ? "today" : "tomorrow"}`,
        message: "Check with your vet if they need a repeat prescription.",
        date: today,
        petId: Number(medication.pet_id),
        link: "/medications",
      });
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// Meal notifications (meal plans come from /pets/meal-plans/, fed meals from
// /pets/meal-ticks/). One reminder per meal, before its time, until it's
// ticked off as fed.
// ---------------------------------------------------------------------------

const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function mealNotifications({
  plan,
  petName,
  mealTicks,
  todayKey,
  today,
  now,
  reminderMinutes,
}) {
  const weekday = WEEKDAY_KEYS[parseDate(todayKey).getDay()];
  const results = [];

  for (const meal of sortMealsByTime(plan.meals ?? [])) {
    const days =
      Array.isArray(meal.days) && meal.days.length ? meal.days : null;
    if (days && !days.includes(weekday)) continue; // not on today

    const isFed = mealTicks.some(
      (tick) =>
        Number(tick.meal_id) === Number(meal.id) &&
        tick.date === todayKey &&
        tick.is_fed,
    );
    if (isFed) continue;

    const at = atTime(today, meal.time);
    const stage = reminderStage(at, now, reminderMinutes);
    if (!stage) continue;

    const mealName = (meal.name || "Meal").toLowerCase();
    results.push({
      id: `meal-${meal.id}-${todayKey}`,
      type: "meal",
      icon: "meal",
      title:
        stage === "soon"
          ? `${petName}'s ${mealName} in ${minutesUntil(at, now)}`
          : `Time for ${petName}'s ${mealName}`,
      message: [meal.food, `at ${formatTime(meal.time)}`]
        .filter(Boolean)
        .join(" "),
      date: at,
      timeLabel: formatTime(meal.time),
      petId: Number(plan.pet_id),
      link: "/meal-plans",
    });
  }

  return results;
}

// ---------------------------------------------------------------------------
// Vet appointment notifications (appointments come from
// /pets/appointments/). Keeps the Appointments feature's "today or
// tomorrow" reminder (getAppointmentReminders in utils/appointments.js),
// plus one shortly before the appointment starts.
// ---------------------------------------------------------------------------

function appointmentNotifications(appointments, now, today, reminderMinutes) {
  const dayReminders = getAppointmentReminders(appointments, now).map(
    (appointment) => ({
      id: `appointment-${appointment.id}-${appointment.reminderDay}`,
      type: "appointment",
      icon: "calendar",
      title: `${appointment.title} ${appointment.reminderDay.toLowerCase()}`,
      message: [
        appointment.pet_name,
        formatAppointmentTime(appointment.starts_at),
        appointment.clinic,
      ]
        .filter(Boolean)
        .join(" · "),
      date: today,
      link: "/appointments",
    }),
  );

  const startingSoon = appointments
    .filter((appointment) => {
      const at = new Date(appointment.starts_at);
      return reminderStage(at, now, reminderMinutes) === "soon";
    })
    .map((appointment) => {
      const at = new Date(appointment.starts_at);
      return {
        id: `appointment-soon-${appointment.id}`,
        type: "appointment",
        icon: "calendar",
        title: `${appointment.title} starts in ${minutesUntil(at, now)}`,
        message: [appointment.pet_name, appointment.clinic]
          .filter(Boolean)
          .join(" · "),
        date: at,
        timeLabel: at.toLocaleTimeString("en-IE", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        link: "/appointments",
      };
    });

  return [...startingSoon, ...dayReminders];
}

// ---------------------------------------------------------------------------
// Putting it together
// ---------------------------------------------------------------------------

/**
 * Builds the full list of notifications, newest first.
 * - pets: from the backend
 * - getExtras(petId): the browser-only pet details (see petExtras.js)
 * - medications / medicationTicks: from the medications API
 * - mealPlans / mealTicks: from the meal plans API
 * - appointments: from the appointments API
 * - settings: preferences.notifications from Settings → Notifications
 * - reminderMinutes: how long before a dose, meal or appointment to remind
 */
export function buildNotifications({
  pets,
  getExtras,
  medications = [],
  medicationTicks = [],
  mealPlans = [],
  mealTicks = [],
  appointments = [],
  settings = {},
  reminderMinutes = 10,
  user = null,
  now = new Date(),
}) {
  const today = startOfToday(now);
  // Same "today" the dashboard uses for its ticks (Irish date)
  const todayKey = getIrishTodayDate();
  const list = [];

  if (pets.length === 0) {
    list.push({
      id: "add-first-pet",
      type: "tip",
      icon: "plus",
      title: "Add your first pet",
      message: "Reminders for their medication and meals will show up here.",
      date: null,
      link: "/pets/new",
    });
  }

  for (const pet of pets) {
    list.push(...petNotifications(pet, getExtras(pet.id), today));
  }

  // Respect the "Medication reminders" switch in Settings
  if (settings.medication !== false) {
    for (const medication of medications) {
      const pet = pets.find((item) => item.id === Number(medication.pet_id));
      if (!pet) continue; // the pet was deleted, so skip its medications
      list.push(
        ...medicationNotifications({
          medication,
          petName: pet.name,
          medicationTicks,
          todayKey,
          today,
          now,
          reminderMinutes,
        }),
      );
    }
  }

  // Respect the "Feeding reminders" switch in Settings
  if (settings.meals !== false) {
    for (const plan of mealPlans) {
      const pet = pets.find((item) => item.id === Number(plan.pet_id));
      if (!pet) continue;
      list.push(
        ...mealNotifications({
          plan,
          petName: pet.name,
          mealTicks,
          todayKey,
          today,
          now,
          reminderMinutes,
        }),
      );
    }
  }

  // Respect the "Vet appointments" switch in Settings
  if (settings.appointments !== false) {
    list.push(
      ...appointmentNotifications(appointments, now, today, reminderMinutes),
    );
  }

  list.push({
    id: "welcome",
    type: "tip",
    icon: "bell",
    title: "Welcome to PawTrack",
    message: "Choose which reminders you want in Settings → Notifications.",
    date: user?.date_joined ? new Date(user.date_joined) : null,
    link: "/settings/notifications",
  });

  // Newest first; notifications without a date go to the bottom
  return list.sort((a, b) => (b.date ?? 0) - (a.date ?? 0));
}

// "Today", "Yesterday", "3 days ago", or a date for anything older
export function formatWhen(date, now = new Date()) {
  if (!date) return "";
  const days = daysBetween(date, now);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString("en-IE", { day: "numeric", month: "short" });
}

export function isToday(date, now = new Date()) {
  return Boolean(date) && daysBetween(date, now) === 0;
}

// ---------------------------------------------------------------------------
// Read / dismissed state, saved in this browser per user
// ---------------------------------------------------------------------------

const CHANGE_EVENT = "pawtrack:notifications-changed";

function storageKey(username) {
  return `pawtrack.notifications.${username ?? "anonymous"}`;
}

export function loadNotificationState(username) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(username)));
    return { read: saved?.read ?? {}, dismissed: saved?.dismissed ?? {} };
  } catch {
    return { read: {}, dismissed: {} };
  }
}

export function saveNotificationState(username, state) {
  try {
    localStorage.setItem(storageKey(username), JSON.stringify(state));
  } catch {
    // Storage blocked or full: the change still applies until refresh
  }
  // Tell the bell in the top bar (and any other listener) to update
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function onNotificationStateChange(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  return () => window.removeEventListener(CHANGE_EVENT, callback);
}

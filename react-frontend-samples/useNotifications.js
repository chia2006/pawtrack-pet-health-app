import { useCallback, useEffect, useState } from "react";

import { listAppointments } from "../api/appointments";
import { getMealPlans, getMealTicks } from "../api/mealPlans";
import { getMedications, getMedicationTicks } from "../api/medications";
import { listPets } from "../api/pets";
import { useCurrentUser } from "./useCurrentUser";
import {
  buildNotifications,
  loadNotificationState,
  onNotificationStateChange,
  saveNotificationState,
} from "../utils/notifications";
import { getIrishTodayDate } from "../utils/mealPlans";
import { loadPetExtras } from "../utils/petExtras";
import { loadPreferences } from "../utils/preferences";

// Builds the notification list and keeps track of which ones are read or
// dismissed. Used by the Notifications page and the bell in the top bar.
// `refreshKey` reloads the data when it changes (the top bar passes the
// current page, so a newly added pet shows up straight away).
// The data is also reloaded every minute, so a "due in 10 minutes" reminder
// appears on time and goes away once the dose or meal is ticked off.
const REFRESH_EVERY_MS = 60 * 1000;

export function useNotifications(refreshKey) {
  const { user } = useCurrentUser();
  const username = user?.username;
  const [pets, setPets] = useState([]);
  const [medications, setMedications] = useState([]);
  const [medicationTicks, setMedicationTicks] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);
  const [mealTicks, setMealTicks] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const [tick, setTick] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [state, setState] = useState(() => loadNotificationState(username));

  // Reload every minute while the page is open
  useEffect(() => {
    const timer = setInterval(
      () => setTick((count) => count + 1),
      REFRESH_EVERY_MS,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isCurrent = true;
    // Ticks are saved against the Irish date, same as the dashboard cards
    const today = getIrishTodayDate();
    // Pets are needed for everything, so a failure there shows an error.
    // The rest are optional: if one fails, the other notifications still show.
    Promise.allSettled([
      listPets(),
      getMedications(),
      getMedicationTicks({ start: today, end: today }),
      getMealPlans(),
      getMealTicks({ start: today, end: today }),
      listAppointments(),
    ]).then(
      ([
        petsResult,
        medsResult,
        medTicksResult,
        mealPlansResult,
        mealTicksResult,
        appointmentsResult,
      ]) => {
        if (!isCurrent) return; // a newer reload has started
        if (petsResult.status === "fulfilled") {
          setPets(petsResult.value);
          setError(null);
        } else {
          setError(petsResult.reason);
        }
        const asList = (result) =>
          result.status === "fulfilled" && Array.isArray(result.value)
            ? result.value
            : [];
        setMedications(asList(medsResult));
        setMedicationTicks(asList(medTicksResult));
        setMealPlans(asList(mealPlansResult));
        setMealTicks(asList(mealTicksResult));
        setAppointments(asList(appointmentsResult));
        setNow(new Date());
        setIsLoading(false);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [refreshKey, tick]);

  // Reload read/dismissed state when the user loads, or when another part
  // of the page (e.g. the bell) changes it
  useEffect(() => {
    setState(loadNotificationState(username));
    return onNotificationStateChange(() =>
      setState(loadNotificationState(username)),
    );
  }, [username]);

  const preferences = loadPreferences();
  const all = buildNotifications({
    pets,
    getExtras: loadPetExtras,
    medications,
    medicationTicks,
    mealPlans,
    mealTicks,
    appointments,
    settings: preferences.notifications,
    reminderMinutes: preferences.reminderMinutes,
    user,
    now,
  });

  const notifications = all
    .filter((item) => !state.dismissed[item.id])
    .map((item) => ({ ...item, isRead: Boolean(state.read[item.id]) }));
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const update = useCallback(
    (change) => {
      const latest = loadNotificationState(username);
      saveNotificationState(username, change(latest));
    },
    [username],
  );

  function markRead(id) {
    update((latest) => ({ ...latest, read: { ...latest.read, [id]: true } }));
  }

  function markAllRead() {
    update((latest) => {
      const read = { ...latest.read };
      notifications.forEach((item) => {
        read[item.id] = true;
      });
      return { ...latest, read };
    });
  }

  function dismiss(id) {
    update((latest) => ({
      ...latest,
      dismissed: { ...latest.dismissed, [id]: true },
    }));
  }

  return {
    notifications,
    unreadCount,
    isLoading: isLoading || !user,
    error,
    markRead,
    markAllRead,
    dismiss,
  };
}

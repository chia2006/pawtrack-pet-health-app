/* =========================================================
   PawTrack – shared JavaScript
   Small bits of interactivity for the prototype.
   Each section checks the element exists first, so this one
   file can be loaded on every page without errors.
   ========================================================= */


/* ---------- 1. Log in form (index.html) ----------
   There is no backend yet, so we don't check the email or
   password. Pressing "Log in" just opens the dashboard.
   Later, this will send the details to the server instead. */
const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();                    // stop the page reloading
    window.location.href = "dashboard.html";   // go to the dashboard
  });
}


/* ---------- 2. Today's date (dashboard.html) ----------
   Shows the real date, e.g. "Thursday 22 October 2026". */
const dateText = document.getElementById("today-date");

if (dateText) {
  const today = new Date();
  dateText.textContent = today.toLocaleDateString("en-IE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}


/* ---------- 3. "Mark as given" (dashboard.html) ----------
   When you click the button (or tick the checkbox) next to a dose:
     - the checkbox gets ticked and locked
     - the button is replaced with a tag like "Given at 8:04 PM"
   This only changes the page; it isn't saved anywhere yet. */
function markAsGiven(dose) {
  const checkbox = dose.querySelector(".dose-checkbox");
  const button = dose.querySelector(".mark-given-button");

  // Tick the checkbox and lock it so it can't be unticked
  checkbox.checked = true;
  checkbox.classList.add("locked");

  // Work out the current time, e.g. "8:04 PM"
  const time = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour24: true
  });

  // Swap the button for a teal tag
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = "Given at " + time;
  button.replaceWith(tag);
}

// Find every dose that has a "Mark as given" button and wire it up
document.querySelectorAll(".dose").forEach(function (dose) {
  const button = dose.querySelector(".mark-given-button");
  const checkbox = dose.querySelector(".dose-checkbox");

  if (button) {
    button.addEventListener("click", function () {
      markAsGiven(dose);
    });
  }

  if (checkbox) {
    checkbox.addEventListener("change", function () {
      markAsGiven(dose);
    });
  }
});

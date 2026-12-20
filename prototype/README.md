# PawTrack – Frontend prototype

A clickable prototype of PawTrack built with plain **HTML, CSS and a little JavaScript**, based on the wireframes in [`docs/wireframes`](../docs/wireframes). There's no backend yet, so all the data on the pages is sample data.

## How to open it

Open `index.html` in any browser (double-click it, or right-click → Open with → your browser). No install or server needed.

In VS Code, the **Live Server** extension is handy: right-click `index.html` → **Open with Live Server**, and the page refreshes every time you save.

## What's built

| Page | File | Notes |
|------|------|-------|
| Log In | `index.html` | "Log in" goes straight to the dashboard (no real login yet) |
| Dashboard | `dashboard.html` | "Mark as given" works on the page, but isn't saved |
| Not built yet | `404.html` | Every link to an unfinished page goes here |

Still to build: My Pets, Pet Profile, Health Log, Medications, Add Medication, Notifications, Meal Plan, Settings, Sign Up.

## Folder layout

```
prototype/
├── index.html        Log In page (the first page)
├── dashboard.html    Dashboard
├── 404.html          "Page not built yet"
├── css/
│   └── styles.css    All the styling, shared by every page
└── js/
    └── script.js     Log in redirect, today's date, "Mark as given"
```

## Adding a new page

1. Copy `dashboard.html` and rename it (e.g. `medications.html`).
2. Change the `<title>` and the heading in the top bar.
3. In the sidebar, move `class="active"` to the new page's link.
4. Replace the content inside `<main class="content">`.
5. Update links that should point to the new page: change `href="404.html"` to `href="medications.html"` in every file.

## Changing the look

Colours, corner sizes and the sidebar width are all set once at the top of `css/styles.css` (the `:root` section). Change `--teal` there and every button and link updates.

## Later: connecting to the backend

The sample data (Biscuit, Carprofen, meals, etc.) will be replaced by real data from the server. If the group uses Django templates, these HTML files become templates and values like `Biscuit` become `{{ pet.name }}`. If the group uses React, the CSS can be reused as-is and each page becomes a component.

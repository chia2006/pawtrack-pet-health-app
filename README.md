# PawTrack: Pet Health Tracker

A full-stack web app for keeping track of your pets' care in one place: pet profiles, medications with reminders, meal plans, vet appointments and a health log, all summarised on a dashboard.

Built as a seven-person team project for **CS353** at Maynooth University (2026), using Scrum, Jira and the university's GitLab.

> **About this repo:** this is a showcase of **my share of the work** on a larger team project. The full app has a working Django backend built by my teammates, and the complete codebase lives in the course's private GitLab repository. This repo presents **my frontend and design work** (wireframes, prototype and selected React files) along with a write-up of my contribution. It isn't a runnable copy of the whole app.

## What's in this repo

| Folder | Contents |
| --- | --- |
| [`prototype/`](prototype/) | My clickable HTML/CSS/JS prototype. Open `prototype/index.html` in a browser, no install needed. |
| [`docs/wireframes/`](docs/wireframes/) | My Figma wireframes for all 10 screens (Landing/Log In, Dashboard, Add/Edit Pet, Pet Profile, Health Log, Medications, Add Medication + Reminder Settings, Notifications, Meal Plan, Settings), exported as PNGs. |
| [`react-frontend-samples/`](react-frontend-samples/) | Selected React files I wrote for the app: Settings pages, Notifications page with timed reminders, search bar, toggle and empty-state components. These are excerpts from the team app and need the rest of it to run. |

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, axios |
| Backend | Django, Django REST Framework (JWT login) |
| Database | SQLite |
| Process | Scrum, Jira user story map, GitLab merge requests, test-driven development |
| Design | Figma wireframes, HTML/CSS prototype |

## My role

I was **frontend developer and UI/UX designer**, and shared the **Scrum Master** role with a teammate.

**Planning and design**
- Wrote the user stories: 16 story cards across 5 activities (account and pet profiles, health stats, medication, meal planning, vet care and sharing), split into 3 releases, and built them into a Jira user story map.
- Researched fitness, health and tracking apps before designing, then made the desktop wireframes in Figma and named the app PawTrack.
- Built the clickable HTML/CSS prototype (login, dashboard and 404 pages) so the team had a shared picture of the app while the backend was being set up. It's in [`prototype/`](prototype/): open `index.html` in a browser.

**React frontend**
- Settings section (Profile, Preferences, Notifications and Account pages).
- My Pets page using real data, with empty states and the Add Pet form.
- Working search bar with page and pet suggestions.
- Notifications page with an unread badge and timed reminders for medication doses, meals and appointments.
- Final polish across the whole app: consistent dashboard cards, Irish dates and 24-hour times, mobile layouts on every page and the PawTrack tab icon.
- Reviewed and merged teammates' merge requests (medications, meal plans, health log and dashboard).

## What I learned

- Running Scrum in a team of seven: sprint planning, story cards, releases and reviewing each other's merge requests.
- React state and effects, client-side routing, a shared axios client that attaches the login token, and responsive theming with CSS variables.
- Agreeing scope honestly: the group cut the Household settings section when there wasn't time to build its backend.

## Team

Aishwarya, Andrei, Anna, Chia, German, Ian and Martin. The backend, medications, meal plans, health log and vet appointments were built by teammates.

## Use of AI

My lecturer allowed AI use as long as it was documented. I used Claude (Anthropic) as a learning and review tool, mainly late in development: it helped write parts of the search bar, notifications and final-polish code, explained frontend techniques I hadn't covered yet, and helped me find bugs. I decided what each feature should do and checked and tested everything before merging.

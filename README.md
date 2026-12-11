# Mazer Project Tracker — JSON-Driven Admin Dashboard

A customized, data-driven project management dashboard built on top of [Mazer](https://github.com/zuramai/mazer) (Bootstrap 5, MIT License). Instead of hardcoding HTML widgets, **both the dashboard layout and its underlying datasets are defined declaratively in JSON** and rendered dynamically into the DOM using modular ES6 JavaScript.

---

## Features

- **Declarative JSON Layout (`spec.json`):** Controls which UI components render, their display order, Bootstrap 5 responsive column widths (`1–12`), anchor IDs, and data bindings without modifying HTML.
- **External Data Binding (`data.json`):** Dynamically populates KPI statistic cards, ApexCharts area visualizations, sprint milestone progress trackers, activity feeds, and task tables.
- **Extensible Component Registry (`components.js`):** Modular registry supporting `statRow`, `chart`, `milestoneList`, `activity`, `table`, and `form`.
- **Sprint & Milestone Progress Tracker (`milestoneList`):** Custom project-management widget displaying deliverable completion percentages, Bootstrap 5 contextual progress bars, owners, task counts, and due dates.
- **Interactive Data Table:** Client-side search filtering, ascending/descending column sorting, pagination, contextual Bootstrap 5 status/priority badges, null-safe fallback cells, and empty-state handling.
- **Dynamic Form & `localStorage` Persistence:** Schema-driven task creation form that validates inputs, clears fields on submit, logs new entries into the activity feed, and persists state across page reloads in `localStorage` (with one-click reset to `data.json` defaults).
- **Live Monaco JSON Spec Editor:** In-browser Monaco Editor (lazy-loaded from CDN with an automatic `<textarea>` fallback for offline use) allowing real-time layout modifications.
- **Theme & Responsive Parity:** Automatically redraws ApexCharts, switches Monaco Editor between `vs` and `vs-dark`, and adapts custom styles when toggling Mazer's Light/Dark theme, while reflowing cleanly across desktop, tablet, and mobile screens.
- **XSS-Safe DOM Construction:** Builds all DOM nodes via `document.createElement` and `document.createTextNode` (`dom.js`) rather than `innerHTML`.

---

## Technologies Used

- **UI Framework:** Bootstrap 5.3.3 & Bootstrap Icons (via Mazer v2.3.1)
- **Language:** Modern ES6+ JavaScript (ES Modules, `Intl.NumberFormat`, `MutationObserver`, `localStorage`)
- **Charts:** ApexCharts v3.44.0
- **Live Spec Editor:** Monaco Editor v0.45.0 (CDN with native `<textarea>` fallback)
- **Build & Templating:** Vite 5, Sass/SCSS, Nunjucks (`vite-plugin-nunjucks`, `vite-plugin-static-copy`)
- **Testing:** Node.js built-in test runner (`node --test`) + `jsdom`

---

## Screenshots

### Dashboard Overview & Velocity Chart
![Mazer Project Tracker Overview](docs/screenshot.png)

### Sprint Milestones, Task Board & Live Spec Editor
![Mazer Project Tracker Workspace](docs/screenshot-workspace.png)

---

## Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/DependarArya1912/mazer.git](https://github.com/DependarArya1912/mazer.git)
   cd mazer
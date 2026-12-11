# Mazer Project Tracker (JSON-Driven Dashboard)

This is a customized version of the [Mazer](https://github.com/zuramai/mazer) Bootstrap 5 admin dashboard template where the entire dashboard UI is driven by JSON rather than hardcoded HTML. Both the page layout (`spec.json`) and the underlying metrics, milestones, and tasks (`data.json`) are fetched at runtime and rendered into the DOM using modular vanilla JavaScript.

**Live demo:** <your-live-url>

## Screenshots

### Dashboard Overview & Velocity Chart
![Dashboard Overview](docs/screenshot.png)

### Sprint Milestones, Task Board & Live Spec Editor
![Dashboard Workspace and Spec Editor](docs/screenshot-workspace.png)

## Setup & Commands

```bash
git clone https://github.com/DependarArya1912/mazer.git
cd mazer
npm install        # uses .npmrc (legacy-peer-deps=true) to resolve Vite 5 peer deps
npm run dev        # starts Vite dev server at http://localhost:5173
npm test           # runs the unit tests via node --test + jsdom
npm run build      # creates production bundle in dist/
npm run preview    # previews the production build at http://localhost:4173
```

## What I Changed

Mazer ships with a fixed dashboard page. I replaced it with a single mount point and built a small JSON-to-DOM renderer on top of it.

| File / folder | What I did |
|---|---|
| `src/index.html` | Replaced the demo dashboard with one mount point plus a collapsible spec editor |
| `src/assets/static/data/spec.json` | Describes the page layout: which components, in what order, how wide |
| `src/assets/static/data/data.json` | Stats, chart series, milestones, activity feed and task rows |
| `src/assets/static/js/jsonui/` | The renderer, component registry, DOM helper, data loader and Monaco editor |
| `src/assets/static/css/jsonui.css` | Small styles that use Mazer's theme variables, so light and dark mode both work |
| `tests/renderer.test.js` | Unit tests for the renderer and components |
| `README_MAZER.md` | The original Mazer README, kept for reference |

## How It Works

```
spec.json + data.json -> api.js -> renderPage() -> component registry -> DOM
```

1. `api.js` loads `spec.json` and `data.json`. It is the only file that knows where the JSON comes from, so pointing it at a real API later means changing two URLs.
2. `renderer.js` goes through `spec.sections` in order. For each section it looks up the `type` in the component registry and passes the rows named by `source`.
3. Each component in `components.js` returns a DOM node, and the renderer places it in a Bootstrap column using the section's `width` (1 to 12).
4. If a section has an unknown `type`, or a component throws an error, the page shows a small alert for that section instead of breaking.
5. `dom.js` builds every element with `createElement` and text nodes, never `innerHTML`, so data from JSON can't inject HTML.

I built it this way so that changing the dashboard means editing JSON, not HTML. Reordering sections, resizing them, or pointing a table at different data needs no code changes.

## Components

| `type` | What it does |
|---|---|
| `statRow` | KPI cards with a label, value, trend percentage and icon |
| `chart` | ApexCharts area chart from `categories` and `series`. Redraws when the theme is toggled |
| `milestoneList` | Sprint milestones with progress bars, owner, task count and due date |
| `activity` | Activity feed. Newly added tasks are logged here automatically |
| `table` | Search, sortable columns, pagination, status and priority badges, empty state |
| `form` | Form built from the `fields` in the spec. Validates input, clears on submit and adds the new task |

## Example Spec

A section in `spec.json`:

```json
{
  "type": "table",
  "title": "Tasks",
  "source": "tasks",
  "width": 8,
  "searchable": true,
  "pageSize": 5,
  "columns": [
    { "key": "task", "label": "Task", "sortable": true },
    { "key": "status", "label": "Status", "render": "badge" },
    { "key": "due", "label": "Due", "sortable": true }
  ]
}
```

The `source` value points to a key in `data.json`:

```json
"tasks": [
  { "id": 101, "task": "Payments API", "assignee": "Asha Rao", "status": "Done", "priority": "High", "due": "2026-12-08" }
]
```

## Adding a New Component

1. Write a function that takes `(spec, rows, ctx)` and returns a DOM node:

   ```js
   function myWidget(spec, rows, ctx) {
     const el = document.createElement("div");
     el.textContent = `${rows.length} items`;
     return el;
   }
   ```

2. Add it to the `registry` object in `components.js`.
3. Use `"type": "myWidget"` in a section of `spec.json`.

## Live Spec Editor

The page has a collapsible panel with the Monaco Editor. Editing the JSON spec there and applying it re-renders the dashboard immediately. Monaco loads from a CDN the first time the panel opens and falls back to a plain `<textarea>` if it can't load, for example when offline. The editor theme switches between light and dark along with Mazer's theme toggle.

## Data and Persistence

Tasks added through the form are saved in the browser's `localStorage`, so they are still there after a reload. The reset button clears them and goes back to the defaults in `data.json`. There is no backend, so saved data is per browser.

## Tests

`npm test` runs the unit tests with Node's built-in test runner and `jsdom`. They cover table pagination, search and the empty state, column sorting, badge colours, stat card formatting, form submission, escaping of HTML in data, and the renderer's handling of unknown or broken sections.

## Limitations and Next Steps

- No backend. Persistence is `localStorage` only.
- Monaco needs internet access on first load; offline, the editor falls back to a textarea.
- With more time I would add a small API for the data, validate the spec against a schema before rendering, and add more component types such as a kanban board.

## Credits

Based on [Mazer](https://github.com/zuramai/mazer) by Saugi (MIT License).
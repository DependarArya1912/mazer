# Mazer Project Tracker (JSON-Driven Dashboard)

A customized version of the [Mazer](https://github.com/zuramai/mazer) Bootstrap 5 admin template where the whole dashboard is driven by JSON instead of hardcoded HTML. The layout lives in `spec.json`, the data in `data.json`, and a small vanilla JavaScript renderer turns both into the page.

## Screenshots

**Dashboard Overview & Velocity Chart**
![Dashboard Overview](docs/screenshot.png)

**Sprint Milestones, Task Board & Live Spec Editor**
![Dashboard Workspace](docs/screenshot-workspace.png)

## Setup

```bash
git clone [https://github.com/DependarArya1912/mazer.git](https://github.com/DependarArya1912/mazer.git)
cd mazer
npm install        # .npmrc sets legacy-peer-deps=true for the Vite 5 peer deps
npm run dev        # http://localhost:5173
npm test           # 9 unit tests (node --test + jsdom)
npm run build      # production bundle in dist/
npm run preview    # http://localhost:4173
```

## What I Changed

| File / folder | Change |
|---|---|
| `src/index.html` | Replaced the static dashboard with a `#jsonui-app` mount point (separate from Mazer's outer `#app` wrapper) and a collapsible Live Spec Editor (`#spec-editor-card`) |
| `src/sidebar-items.json` | Replaced Mazer's 30+ template links with Project Workspace links (Dashboard Overview, Sprint Milestones, Task Board, Live Spec Editor) that jump to section anchors |
| `src/assets/static/data/spec.json` | Layout spec: section IDs, order, Bootstrap widths (1 to 12), data sources, chart type, table columns and form fields |
| `src/assets/static/data/data.json` | Data for `stats`, `progress` (chart), `milestones`, `activity` and `tasks` |
| `src/assets/static/js/jsonui/` | The renderer: `api.js`, `dom.js`, `renderer.js`, `components.js`, `editor.js`, `main.js` (see below) |
| `src/assets/static/css/jsonui.css` | Custom styles built on Mazer's CSS variables, so light and dark themes both work |
| `tests/renderer.test.js` | 9 unit tests for the renderer and components |
| `package.json` | `test` script is now `node --test tests/*.test.js`, so `npm test` skips third-party test files copied into `dist/` by the build |
| `.npmrc` | `legacy-peer-deps=true`, so `npm install` resolves the `vite-plugin-static-copy` peer dependencies with Vite 5 |
| `README_MAZER.md` | The original Mazer README, kept for reference |
| `docs/` | Dashboard screenshots |

## How It Works

```text
spec.json + data.json -> api.js -> renderPage() -> component registry -> DOM
```

- `api.js` fetches the two JSON files. It's the only file that knows where data comes from.
- `renderer.js` loops over the spec sections, finds each `type` in the registry and builds a responsive grid column. It destroys old ApexCharts before redrawing, shows a `placeholder-glow` skeleton while loading, and wraps each section in `try/catch`, so one broken section shows an alert instead of crashing the page.
- `dom.js` builds every element with `createElement` and text nodes, never `innerHTML`, so JSON data can't inject HTML.
- `editor.js` lazy-loads Monaco Editor 0.45.0 from jsDelivr, with a `<textarea>` fallback when offline. Apply re-renders the page from the edited spec, and Reset restores the default.
- `main.js` handles the first load, saves tasks in `localStorage` (`mazer_tracker_data_v1`), logs new tasks in the activity feed, and uses a `MutationObserver` on `data-bs-theme` to redraw charts and switch the Monaco theme with Mazer's light/dark toggle.

## Components

`statRow` (KPI cards with trend), `chart` (ApexCharts area), `milestoneList` (progress bars, owner, due date), `activity` (feed), `table` (search, sort, pagination, badges, empty state) and `form` (built from the spec's `fields`).

Example section from `spec.json`:

```json
{
  "type": "table",
  "title": "Tasks",
  "source": "tasks",
  "width": 8,
  "searchable": true,
  "columns": [
    { "key": "task", "label": "Task", "sortable": true },
    { "key": "status", "label": "Status", "render": "badge" }
  ]
}
```

To add a component, write a function `(spec, rows, ctx) => DOM node`, add it to the `registry` in `components.js`, then use its name as `"type"` in the spec.

## Limitations

- No backend: data is saved per browser in `localStorage`.
- Monaco needs internet on first load, otherwise the editor falls back to a textarea.

## Credits

Based on [Mazer](https://github.com/zuramai/mazer) by Saugi, MIT License.
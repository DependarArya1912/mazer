# Mazer Project Tracker (JSON-Driven Dashboard)

This is a customized version of the [Mazer](https://github.com/zuramai/mazer) Bootstrap 5 admin dashboard template where the entire dashboard UI is driven by JSON rather than hardcoded HTML. Both the page layout (`spec.json`) and the underlying metrics, milestones, and tasks (`data.json`) are fetched at runtime and rendered into the DOM using modular vanilla JavaScript.

## Screenshots

### Dashboard Overview & Velocity Chart
![Dashboard Overview](docs/screenshot.png)

### Sprint Milestones, Task Board & Live Spec Editor
![Dashboard Workspace and Spec Editor](docs/screenshot-workspace.png)

## Setup & Commands

```bash
git clone [https://github.com/DependarArya1912/mazer.git](https://github.com/DependarArya1912/mazer.git)
cd mazer
npm install        # uses .npmrc (legacy-peer-deps=true) to resolve Vite 5 peer deps
npm run dev        # starts Vite dev server at http://localhost:5173
npm test           # runs the unit tests via node --test + jsdom
npm run build      # creates production bundle in dist/
npm run preview    # previews the production build at http://localhost:4173
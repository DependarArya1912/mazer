import { h, isDark, alertBox } from "./dom.js";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("en-IN");
const formats = { currency: (v) => inr.format(v), number: (v) => num.format(v), percent: (v) => `${v}%` };

export const badgeColor = {
  "To do": "secondary",
  "In progress": "primary",
  Blocked: "danger",
  Done: "success",
  High: "danger",
  Medium: "warning",
  Low: "info",
  "On track": "success",
  "At risk": "warning",
  Behind: "danger",
  Completed: "success",
};

const card = (title, ...body) =>
  h("div", { class: "card" }, title && h("div", { class: "card-header" }, h("h4", {}, title)), h("div", { class: "card-body" }, body));

function statRow(spec, items) {
  const row = h("div", { class: "row" });
  for (const s of items) {
    const up = s.change >= 0, good = s.invert ? !up : up;
    row.append(h("div", { class: "col-6 col-lg-3" }, h("div", { class: "card" }, h("div", { class: "card-body d-flex align-items-center gap-3 py-4" },
      h("div", { class: "stat-icon" }, h("i", { class: `bi bi-${s.icon || "graph-up"}` })),
      h("div", {}, h("h6", { class: "text-muted mb-1" }, s.label), h("h5", { class: "mb-0" }, (formats[s.format] || formats.number)(s.value)),
        h("small", { class: good ? "text-success" : "text-danger" }, `${up ? "▲" : "▼"} ${Math.abs(s.change)}%`))))));
  }
  return row;
}

function chart(spec, data, ctx) {
  const box = h("div");
  requestAnimationFrame(() => {
    const c = new ApexCharts(box, {
      chart: { type: spec.chartType || "line", height: 300, toolbar: { show: false }, background: "transparent" },
      theme: { mode: isDark() ? "dark" : "light" },
      colors: ["#0f766e", "#d97706"],
      series: data.series,
      xaxis: { categories: data.categories },
      dataLabels: { enabled: false },
      stroke: { curve: "smooth", width: 2 },
    });
    ctx.charts.push(c);
    c.render();
  });
  return card(spec.title, box);
}

function milestoneList(spec, items) {
  if (!items.length) {
    return card(spec.title, h("p", { class: "text-muted mb-0" }, spec.emptyText || "No milestones scheduled."));
  }
  const list = h("div", { class: "d-flex flex-column gap-3" });
  for (const m of items) {
    const pct = Math.max(0, Math.min(100, Number(m.progress) || 0));
    const tone = badgeColor[m.status] || (pct === 100 ? "success" : "primary");
    list.append(
      h("div", { class: "border rounded p-3" },
        h("div", { class: "d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1" },
          h("strong", {}, m.title),
          h("span", { class: `badge bg-${tone}` }, m.status || `${pct}%`)
        ),
        h("div", { class: "d-flex justify-content-between text-muted small mb-2" },
          h("span", {}, `${m.owner || "Unassigned"} • ${m.completed ?? 0}/${m.total ?? 0} tasks`),
          h("span", {}, `Due ${m.due || "TBD"}`)
        ),
        h("div", { class: "progress", style: "height: 8px;" },
          h("div", {
            class: `progress-bar bg-${tone}`,
            role: "progressbar",
            style: `width: ${pct}%;`,
            "aria-valuenow": pct,
            "aria-valuemin": 0,
            "aria-valuemax": 100,
          })
        )
      )
    );
  }
  return card(spec.title, list);
}

function activity(spec, items) {
  if (!items.length) return card(spec.title, h("p", { class: "text-muted mb-0" }, "Nothing has happened yet."));
  return card(spec.title, h("ul", { class: "list-unstyled mb-0" }, items.map((a) =>
    h("li", { class: "d-flex gap-3 mb-3" }, h("div", { class: "avatar-initial" }, a.who[0]), h("div", {}, h("div", {}, h("strong", {}, a.who), ` ${a.what}`), h("small", { class: "text-muted" }, a.when))))));
}

function table(spec, rows) {
  const st = { q: "", key: null, dir: 1, page: 0 };
  const tbody = h("tbody"), pager = h("div", { class: "d-flex justify-content-between align-items-center" });
  const cell = (col, row) => {
    const v = row[col.key];
    if (v == null || v === "") return "—";
    if (col.render === "badge") return h("span", { class: `badge bg-${col.colors?.[v] || badgeColor[v] || "primary"}` }, v);
    if (col.render === "currency") return inr.format(v);
    return v;
  };
  function draw() {
    let list = rows.filter((r) => !st.q || spec.columns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(st.q)));
    if (st.key) list = [...list].sort((a, b) => (a[st.key] > b[st.key] ? 1 : a[st.key] < b[st.key] ? -1 : 0) * st.dir);
    const size = spec.pageSize || 10, pages = Math.max(1, Math.ceil(list.length / size));
    st.page = Math.min(st.page, pages - 1);
    tbody.replaceChildren(...(list.length ? list.slice(st.page * size, st.page * size + size).map((r) => h("tr", {}, spec.columns.map((c) => h("td", {}, cell(c, r)))))
      : [h("tr", {}, h("td", { colspan: spec.columns.length, class: "text-center text-muted py-4" }, spec.emptyText || "No data."))]));
    pager.replaceChildren(h("small", { class: "text-muted" }, `${list.length} result${list.length === 1 ? "" : "s"}`),
      h("div", { class: "btn-group btn-group-sm" },
        h("button", { class: "btn btn-outline-primary", disabled: st.page === 0, onclick: () => { st.page--; draw(); } }, "Previous"),
        h("button", { class: "btn btn-outline-secondary", disabled: true }, `${st.page + 1} / ${pages}`),
        h("button", { class: "btn btn-outline-primary", disabled: st.page >= pages - 1, onclick: () => { st.page++; draw(); } }, "Next")));
  }
  const head = h("tr", {}, spec.columns.map((c) => h("th", { class: c.sortable ? "sortable" : "", onclick: c.sortable ? () => { st.dir = st.key === c.key ? -st.dir : 1; st.key = c.key; draw(); } : null }, c.label)));
  const search = spec.searchable && h("input", { class: "form-control mb-3", type: "search", placeholder: spec.searchPlaceholder || "Search", "aria-label": "Search table", oninput: (e) => { st.q = e.target.value.trim().toLowerCase(); st.page = 0; draw(); } });
  draw();
  return card(spec.title, search, h("div", { class: "table-responsive" }, h("table", { class: "table table-hover align-middle" }, h("thead", {}, head), tbody)), pager);
}

function form(spec, rows, ctx) {
  const msg = h("div"), f = h("form", { novalidate: false });
  for (const fd of spec.fields) {
    const id = `f-${spec.target}-${fd.name}`;
    const input = fd.type === "select"
      ? h("select", { class: "form-select", id, name: fd.name }, fd.options.map((o) => h("option", { value: o }, o)))
      : h("input", { class: "form-control", id, name: fd.name, type: fd.type || "text", required: fd.required, min: fd.min });
    f.append(h("div", { class: "mb-3" }, h("label", { class: "form-label", for: id }, fd.label), input));
  }
  f.append(h("button", { class: "btn btn-primary", type: "submit" }, spec.submitLabel || "Save"), msg);
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(f));
    for (const fd of spec.fields) if (fd.type === "number") row[fd.name] = Number(row[fd.name]);
    try {
      await ctx.addRow(spec.target, row);
      f.reset();
    } catch (err) {
      msg.replaceChildren(h("div", { class: "mt-3" }, alertBox(err.message)));
    }
  });
  return card(spec.title, f);
}

export const registry = { statRow, chart, milestoneList, activity, table, form };
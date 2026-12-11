import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const { window } = new JSDOM("<!doctype html><div id='root'></div>");
const chartCalls = [];
Object.assign(globalThis, {
  window, document: window.document, Node: window.Node, FormData: window.FormData,
  requestAnimationFrame: (fn) => fn(),
  ApexCharts: class { constructor(_, opts) { chartCalls.push(opts); } render() {} destroy() {} },
});
const { renderPage } = await import("../src/assets/static/js/jsonui/renderer.js");
const { registry } = await import("../src/assets/static/js/jsonui/components.js");

const rows = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, task: `Task ${i + 1}`, status: i % 2 ? "Done" : "To do" }));
const tableSpec = { columns: [{ key: "id", label: "#", sortable: true }, { key: "task", label: "Task" }, { key: "status", label: "Status", render: "badge" }], searchable: true, pageSize: 5, emptyText: "Nothing found" };
const bodyRows = (el) => [...el.querySelectorAll("tbody tr")].map((tr) => tr.textContent);
const typeInto = (input, value) => { input.value = value; input.dispatchEvent(new window.Event("input")); };

test("table paginates", () => {
  const el = registry.table(tableSpec, rows);
  assert.equal(bodyRows(el).length, 5);
  el.querySelectorAll(".btn-group button")[2].click();
  assert.match(bodyRows(el)[0], /Task 6/);
  assert.match(el.querySelector(".btn-group").textContent, /2 \/ 3/);
});

test("table search filters rows and shows the empty text", () => {
  const el = registry.table(tableSpec, rows);
  typeInto(el.querySelector("input"), "task 11");
  assert.deepEqual(bodyRows(el).length, 1);
  typeInto(el.querySelector("input"), "zzz");
  assert.equal(bodyRows(el)[0], "Nothing found");
});

test("clicking a sortable header sorts ascending, then descending", () => {
  const el = registry.table(tableSpec, rows);
  const th = el.querySelector("th");
  th.click();
  assert.match(bodyRows(el)[0], /Task 1$|Task 1To do/);
  th.click();
  assert.match(bodyRows(el)[0], /Task 12/);
});

test("badge colours come from the default map and can be overridden per column", () => {
  const el = registry.table({ ...tableSpec, columns: [{ key: "status", label: "S", render: "badge", colors: { Done: "dark" } }] }, rows);
  assert.ok(el.querySelector(".badge.bg-dark"));
  assert.ok(el.querySelector(".badge.bg-secondary"));
});

test("statRow formats values and invert flips the trend colour", () => {
  const el = registry.statRow({}, [{ label: "Open", value: 1240, change: 5 }, { label: "Overdue", value: 3, change: 50, invert: true }]);
  const [a, b] = el.querySelectorAll("small");
  assert.match(el.textContent, /1,240/);
  assert.ok(a.classList.contains("text-success"));
  assert.ok(b.classList.contains("text-danger"));
});

test("form submit passes typed values to ctx.addRow", async () => {
  const calls = [];
  const spec = { target: "tasks", fields: [{ name: "task", label: "Task", type: "text" }, { name: "hours", label: "Hours", type: "number" }, { name: "priority", label: "P", type: "select", options: ["High", "Low"] }] };
  const el = registry.form(spec, [], { addRow: async (t, r) => calls.push([t, r]) });
  el.querySelector("[name=task]").value = "Write docs";
  el.querySelector("[name=hours]").value = "3";
  el.querySelector("form").dispatchEvent(new window.Event("submit", { cancelable: true }));
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(calls, [["tasks", { task: "Write docs", hours: 3, priority: "High" }]]);
});

test("data is rendered as text, never as HTML", () => {
  const el = registry.table(tableSpec, [{ id: 1, task: "<img src=x onerror=alert(1)>", status: "Done" }]);
  assert.equal(el.querySelector("img"), null);
  assert.match(el.textContent, /<img src=x/);
});

test("renderPage draws sections in order, binds chart data and reports bad specs", () => {
  const root = document.getElementById("root"), ctx = { charts: [], addRow() {} };
  const progress = { categories: ["W1"], series: [{ name: "A", data: [1] }] };
  renderPage({ sections: [{ type: "chart", title: "C", source: "progress", chartType: "area" }, { type: "nope" }, { type: "table", source: "x" }] }, { progress }, root, ctx);
  assert.deepEqual(chartCalls.at(-1).series, progress.series);
  assert.equal(ctx.charts.length, 1);
  const alerts = [...root.querySelectorAll(".alert")].map((a) => a.textContent);
  assert.match(alerts[0], /Unknown component type "nope"/);
  assert.match(alerts[1], /Could not render "table"/);
});

test("milestoneList renders progress bars, due dates, and empty fallback", () => {
  const empty = registry.milestoneList({ title: "Milestones", emptyText: "No milestones" }, []);
  assert.match(empty.textContent, /No milestones/);

  const el = registry.milestoneList({ title: "Milestones" }, [
    { title: "Sprint 13", owner: "Dev Patel", completed: 7, total: 9, progress: 78, status: "On track", due: "2026-12-16" },
  ]);
  assert.match(el.textContent, /Sprint 13/);
  assert.match(el.textContent, /7\/9 tasks/);
  assert.ok(el.querySelector(".badge.bg-success"));
  assert.equal(el.querySelector(".progress-bar").getAttribute("aria-valuenow"), "78");
});
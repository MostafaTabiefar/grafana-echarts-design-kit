---
name: grafana-design-kit
description: Build or restyle Grafana dashboards with the gx design kit — Business Text (Handlebars/CSS/JS) KPI cards, headers, filter tabs and target bullets plus Apache ECharts trends, donuts and ranked bars, with a scoped theme. Use when asked to make a Grafana dashboard look polished/presentation-ready, add KPI cards, cumulative-vs-target charts, run-rate projections, or replace stat/pie/bar-gauge panels.
---

# gx design kit

Source of truth: the assets in `theme/` and `panels/`, assembled by `build/build_demo.py`. Copy the assets; don't retype them. Load `docs/techniques.md` only when you need the details of a trick.

## Which component for what

| Need | Use | Data contract |
|---|---|---|
| KPI row | `kpi-cards.html` (one Business Text panel draws every card) + `countup.js` | one row of **pre-formatted strings** |
| Trend vs plan | `trend-vs-target.js` | `Hour`, actual (null for incomplete hours), target, `Ach Label` = "until HH:00" while the day is open; optional `RR <metric>` |
| Attainment | `target-bullets.js`, reading the trend panel via `-- Dashboard --` | same rows as the trend |
| Share of total | `donut.js` (≤ 6 categories, one hero share) or `ranked-bars.js` (many categories) | name + count (+ optional share) |
| Filters | `filters.html` + `filters.js` | hidden variables (`hide: 2`) |
| Definitions | `footer.html` | none |

## Rules

1. Replace `stat`, `piechart`, `bargauge` and `timeseries` with the components above. Keep native tables for detail.
2. SQL returns presentation-ready columns (formatted numbers, CSS class names). Templates stay dumb.
3. Use one heavy query per topic, and point helper panels at it with `-- Dashboard --` (`{"datasource":{"type":"datasource","uid":"-- Dashboard --"},"panelId":N}`).
4. Colours carry meaning: accent = brand, today colour = actual, dashed grey = target, dotted = run rate, green/amber/red = status only.
5. Every ECharts panel handles empty frames. Every `afterRender` is idempotent.
6. Scope chrome CSS to `body.gx-on`. Never ship global overrides.
7. Before importing or staging, build, then run `check_panels.mjs` (companion repo) on synthetic samples and on empty data.
8. Ship synthetic data only in examples and screenshots.

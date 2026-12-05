# Grafana Design Kit: Business Text + ECharts

A small design system for **presentation-grade Grafana dashboards**, built from three panel types: Business Text (Handlebars + CSS + JS), Apache ECharts, and the native table. It gives you KPI cards, cumulative-vs-target trends with a run-rate projection, target bullets, donuts with a value legend, ranked bars, in-panel filter tabs, count-up numbers and a freshness pill. A scoped theme restyles Grafana itself only while the dashboard is open.

**Try it in 2 minutes, with no database:** `python build/build_demo.py`, then import `examples/demo-dashboard.json` and pick a TestData data source. All demo data is synthetic.

## Layout of the demo (1920×1080 kiosk)

```
┌ header: title · period · channel · ● LIVE · data to 13:58 ────────────────────────┐ h2
├ filter tabs: Period  Today Yesterday This month    Channel  All Web App ─────────┤ h1
├ KPI cards ×5 (icon · label · big number · two sub-metrics) ─────────────────────┤ h4
├ Orders: running total vs target │ Revenue: running total vs target │ Target bullets ┤ h7
├ Status donut                    │ Channel ranked bars              │ Category bars  ┤ h7
└ footer: metric definitions ───────────────────────────────────────────────────────┘ h2
```

## Contents

| Path | What |
|---|---|
| `theme/theme.css` | Design tokens (`--gx-*`), Grafana chrome overrides scoped to `body.gx-on`, KPI cards, bullets, tabs, pill, notes |
| `theme/inject-theme.js` | Header `afterRender`: injects the CSS into `<head>`, toggles `body.gx-on` on SPA navigation, paints the page background, makes "bare" panels transparent |
| `theme/filters.js` | Underline tabs that drive **hidden** dashboard variables through `locationService.partial` |
| `theme/countup.js` | Numbers that changed since the last refresh animate and flash green or red |
| `panels/echarts/prelude.js` | Shared helpers: `F()` and `FB()` frame readers, palette `C`, axis and tooltip styles, `fmt0`, `EMPTY()` |
| `panels/echarts/trend-vs-target.js` | Cumulative actual vs cumulative target, per-hour bars, NOW marker, run-rate projection, end-of-line labels |
| `panels/echarts/donut.js` | Donut with the hero share in the middle and an aligned value + share legend |
| `panels/echarts/ranked-bars.js` | Share bars with colour by meaning, folding the tail into "Other (n)" |
| `panels/business-text/*.html` | Header, filter bar, KPI cards, footer templates |
| `panels/business-text/target-bullets.js` | Attainment bullets (0–125 % track, 100 % tick, ≥90 / 70–90 / <70 colour bands) |
| `build/build_demo.py` | `bt_panel()` / `ec_panel()` factories; assembles assets into dashboard JSON |
| `examples/` | Built demo dashboard and synthetic samples for offline JS checks |
| `docs/design-system.md` | Tokens, visual grammar, layout grid |
| `docs/techniques.md` | How each trick works, with gotchas |

## Working with it

- **Edit assets, not JSON.** The JSON is a build artifact; regenerate it with the builder.
- Test panel JS offline before importing, with `check_panels.mjs` from the companion repo **grafana-dashboard-workflow**:
  `node ../grafana-dashboard-workflow/tools/check_panels.mjs examples/demo-dashboard.json examples/samples.demo.json`
- To use it on real data, swap the CSV targets for SQL. Let SQL return **presentation-ready** columns (formatted strings, CSS class names such as `live_cls`) so the templates stay dumb. Share one heavy query across panels with the `-- Dashboard --` data source.
- To rebrand, change the tokens in `theme.css` and the palette `C` in `prelude.js`.

Required plugins:
- [Business Text](https://grafana.com/grafana/plugins/marcusolsson-dynamictext-panel/)
- [Apache ECharts](https://grafana.com/grafana/plugins/volkovlabs-echarts-panel/)

## Use with Claude Code

`.claude/skills/grafana-design-kit/SKILL.md` teaches Claude to build or restyle a dashboard with this kit: which panel type to use for what, the data contract of each component, and the gotchas.

<div align="center">

# Grafana Design Kit: Business Text + Apache ECharts

**Presentation-grade Grafana dashboards from three panel types: KPI cards, cumulative-vs-target
trends with a run-rate projection, target bullets, donuts, ranked bars and in-panel filter tabs,
with a theme that restyles Grafana only while the dashboard is open.**

[![Grafana](https://img.shields.io/badge/Grafana-dashboard-F46800?logo=grafana&logoColor=white)](https://grafana.com/docs/grafana/latest/dashboards/)
[![Apache ECharts](https://img.shields.io/badge/Apache%20ECharts-panels-AA344D?logo=apacheecharts&logoColor=white)](https://grafana.com/grafana/plugins/volkovlabs-echarts-panel/)
[![Business Text](https://img.shields.io/badge/Business%20Text-Handlebars-7C5CFF)](https://grafana.com/grafana/plugins/marcusolsson-dynamictext-panel/)
[![No database needed](https://img.shields.io/badge/demo-no%20database%20needed-38BDF8)](#quick-start)
[![AGENTS.md](https://img.shields.io/badge/AGENTS.md-Claude%20%C2%B7%20Codex%20%C2%B7%20Gemini%20%C2%B7%20Cursor%20%C2%B7%20Copilot-6E56CF)](docs/working-with-ai.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**English** · [فارسی](README.fa.md)

<img src="assets/screenshots/dashboard.png" alt="Grafana sales dashboard built with the design kit: header with a LIVE freshness pill, filter tabs, five KPI cards, orders and revenue running total vs target with run-rate projection, target attainment bullets, order status donut and ranked bars by channel and category" width="900">

</div>

---

## Why this kit?

Grafana's stat, pie and bar gauge panels are built for monitoring. On a wall screen or in a
management review, they look like an ops console. This kit replaces them with a small, consistent
design system built from **three panel types**: Business Text (Handlebars + CSS + JS),
Apache ECharts, and Grafana's own table.

- **One visual language:** design tokens, one accent colour, one "today" colour, and colours that keep the same meaning in every chart.
- **Answers, not just numbers:** every trend compares the actual running total with the target and projects the end of the day.
- **Safe to install:** the theme is scoped to `body.gx-on`, so other dashboards in the same browser tab are not affected.
- **Robust:** every panel handles empty data and every `afterRender` is idempotent, so a new day or a narrow filter never shows a broken panel.

## Features

| | Component | What it shows |
|---|---|---|
| 🔢 | **KPI cards** | Icon, label, big number and two sub-metrics. Numbers that changed since the last refresh count up and flash green or red |
| 📈 | **Trend vs target** | Cumulative actual vs cumulative target, per-hour bars, a "now" marker, a **run-rate projection** and end-of-line labels instead of a legend |
| 🎯 | **Target bullets** | Attainment on a 0–125 % track with a 100 % tick and ≥90 / 70–90 / <70 % colour bands |
| 🍩 | **Donut** | The hero share in the middle and an aligned value + share legend |
| 📊 | **Ranked bars** | Share bars coloured by meaning, with the long tail folded into "Other (n)" |
| 🗂️ | **Filter tabs** | Underline tabs and dropdowns inside the dashboard that drive hidden dashboard variables |
| 🔀 | **Extra charts** | Sankey flow, 100 % stacked bars and before → now dumbbells with click-to-filter (not in the demo; tested on synthetic data) |
| 🟢 | **Header and freshness pill** | Title, period, filters in effect and a LIVE / late / stale pill driven by the data's lag |
| 🎨 | **Scoped theme** | Restyles Grafana's own chrome and page background only while this dashboard is open |

## Screenshots

> All screenshots use the synthetic demo data from Grafana's TestData data source.

<table>
  <tr>
    <td colspan="2"><img src="assets/screenshots/kpi-cards.png" alt="Grafana KPI cards built with Business Text: orders, net revenue, items sold, average order value and discount, each with two sub-metrics"><p align="center"><b>KPI cards:</b> one Business Text panel draws the whole row</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screenshots/trend-vs-target.png" alt="Apache ECharts chart in Grafana: orders running total vs target with hourly bars, a dashed target line, a dotted run-rate projection and a now marker"><p align="center"><b>Trend vs target:</b> running total, target and run rate</p></td>
    <td width="50%"><img src="assets/screenshots/target-bullets.png" alt="Grafana target attainment bullets for orders and net revenue with a 100 percent tick, status colours and the run rate by end of day"><p align="center"><b>Target bullets:</b> attainment and run rate per metric</p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="assets/screenshots/breakdowns.png" alt="Apache ECharts donut of order status with an aligned value and share legend, and ranked bars of orders by channel in Grafana"><p align="center"><b>Breakdowns:</b> donut with a value legend, and ranked bars</p></td>
  </tr>
</table>

## Quick start

Try it in about two minutes, with no database:

1. Install the [Business Text](https://grafana.com/grafana/plugins/marcusolsson-dynamictext-panel/) and [Apache ECharts](https://grafana.com/grafana/plugins/volkovlabs-echarts-panel/) panel plugins.
2. Build the dashboard JSON (or use the one already in [`examples/`](examples/demo-dashboard.json)):
   ```bash
   node build/build_demo.mjs
   ```
   You only need Node.js 22+; there are no packages to install.
3. In Grafana, select **Dashboards → New → Import**, upload `examples/demo-dashboard.json` and pick a **TestData** data source.
4. For the intended look, open it in kiosk mode at 1920×1080.

## Use it on your own data

- **Edit the assets, not the JSON.** The dashboard JSON is a build artifact: change the files in `theme/` and `panels/` (and the layout and bindings in [`build/demo-spec.json`](build/demo-spec.json)), then run the builder again.
- **Restyling an existing dashboard?** Patch a copy of it with the components you need instead of rebuilding it from the demo.
- **Replace the CSV targets with SQL.** Let SQL return **presentation-ready** columns for the KPI cards (formatted strings, CSS class names such as `live_cls`) so the templates stay simple, and plain numbers for the charts. The exact contract of every component is in [`docs/components.md`](docs/components.md).
- **Share one heavy query** between panels with the `-- Dashboard --` data source.
- **Rebrand** by changing the `--gx-*` tokens in [`theme/theme.css`](theme/theme.css) and the palette `C` in [`panels/echarts/prelude.js`](panels/echarts/prelude.js).

## Dashboard layout

```text
┌ header: title · period · channel · ● LIVE · data to 13:58 ────────────────────────┐ h2
├ filter tabs: Period  Today Yesterday This month    Channel  All Web App ─────────┤ h1
├ KPI cards ×5 (icon · label · big number · two sub-metrics) ─────────────────────┤ h4
├ Orders: running total vs target │ Revenue: running total vs target │ Target bullets ┤ h7
├ Status donut                    │ Channel ranked bars              │ Category bars  ┤ h7
└ footer: metric definitions ───────────────────────────────────────────────────────┘ h2
```

## Repository structure

| Path | What |
|---|---|
| [`theme/theme.css`](theme/theme.css) | Design tokens (`--gx-*`), Grafana chrome overrides scoped to `body.gx-on`, KPI cards, bullets, tabs, pill, notes |
| [`theme/inject-theme.js`](theme/inject-theme.js) | Header `afterRender`: injects the CSS, toggles `body.gx-on` on navigation, paints the page background, makes "bare" panels transparent |
| [`theme/filters.js`](theme/filters.js) | Underline tabs and `<select>` dropdowns that drive **hidden** dashboard variables through `locationService.partial` |
| [`theme/countup.js`](theme/countup.js) | Numbers that changed since the last refresh animate and flash green or red |
| [`panels/echarts/prelude.js`](panels/echarts/prelude.js) | Shared helpers: frame readers `F()` and `FB()`, palette `C`, axis and tooltip styles, `fmt0`, `EMPTY()` |
| [`panels/echarts/trend-vs-target.js`](panels/echarts/trend-vs-target.js) | Cumulative actual vs target, per-hour bars, now marker, run-rate projection, end-of-line labels |
| [`panels/echarts/donut.js`](panels/echarts/donut.js) | Donut with the hero share in the middle and an aligned legend |
| [`panels/echarts/ranked-bars.js`](panels/echarts/ranked-bars.js) | Share bars coloured by meaning, tail folded into "Other (n)" |
| [`panels/echarts/sankey.js`](panels/echarts/sankey.js), [`stacked-100.js`](panels/echarts/stacked-100.js), [`dumbbell.js`](panels/echarts/dumbbell.js) | Extra charts: flow between steps, part-of-whole per group, biggest changes between two periods |
| [`panels/business-text/`](panels/business-text/kpi-cards.html) | Header, filter bar, KPI cards and footer templates, and the target bullets |
| [`build/demo-spec.json`](build/demo-spec.json) | Demo layout, variables, synthetic CSV data and the asset binding of every panel |
| [`build/build_demo.mjs`](build/build_demo.mjs) | Assembles the assets into dashboard JSON, synthetic samples and a build manifest |
| [`tools/check_panels.mjs`](tools/check_panels.mjs) | Runs every panel's JS offline on sample rows, zero rows and no frames |
| [`tests/`](tests/build.test.mjs) | Build, panel, run-rate, theme and AI-file tests (`node --test tests/*.test.mjs`) |
| [`examples/`](examples/demo-dashboard.json) | The built demo dashboard, synthetic samples and the build manifest |
| [`docs/components.md`](docs/components.md) | Exact data contract, `CFG` keys and binding of every component |
| [`docs/design-system.md`](docs/design-system.md) | Tokens, visual grammar and layout grid |
| [`docs/techniques.md`](docs/techniques.md) | How each trick works, with the gotchas |
| [`docs/validation.md`](docs/validation.md) | What the offline checks cover, and what still needs a real Grafana |
| [`docs/lessons-learned.md`](docs/lessons-learned.md) | 42 lessons from a live production dashboard: freshness, midnight, partial buckets, number formats, card wording |
| [`AGENTS.md`](AGENTS.md) | Instructions for every AI tool, in one file |
| [`ai/`](ai/context-lite.md) | The kit packed into single files for chat apps, APIs and local models |

## Use with any AI tool

The kit's AI instructions live in **one** file, [`AGENTS.md`](AGENTS.md), and the exact component
contracts are in [`docs/components.md`](docs/components.md). Each tool's own file only points to
them, so the rules can't drift apart.

| You use | It reads |
|---|---|
| Claude Code | `CLAUDE.md` → `AGENTS.md`, and the skill in `.claude/skills/grafana-design-kit/` |
| OpenAI Codex | `AGENTS.md`, and the skill in `.agents/skills/grafana-design-kit/` |
| Gemini CLI | `GEMINI.md` → `AGENTS.md` |
| Cursor | `.cursor/rules/grafana-design-kit.mdc` → `AGENTS.md` and `docs/components.md` |
| GitHub Copilot | `.github/copilot-instructions.md` → `AGENTS.md` |
| ChatGPT, Claude.ai, Gemini, an API or a local model | one file from `ai/`, uploaded or used as the system prompt |

- [`ai/context-lite.md`](ai/context-lite.md) has the rules, contracts and design system, small enough for models with a short context.
- [`ai/context-full.md`](ai/context-full.md) adds every source asset, the builder and the checker, so the model copies the real code instead of reinventing it.

Example prompts and the chat-app workflow are in [docs/working-with-ai.md](docs/working-with-ai.md).
After changing docs or assets, run `node build/build_ai_bundle.mjs`; the tests fail when the bundles
are out of date.

## FAQ

### Which Grafana version does it need?

The demo was tested on Grafana 13.3.2 with Business Text 6.1.0 and Apache ECharts 7.1.0.
The theme restyles Grafana through stable `data-testid` attributes rather than class names, so it
keeps working across Grafana upgrades better than CSS that targets generated class names.

### Will the theme change my other dashboards?

No. Grafana is a single-page app, so global CSS would leak into every dashboard opened later in
the same tab. All chrome overrides are scoped to `body.gx-on`, and the class is removed as soon as
you navigate away from this dashboard.

### Why Business Text and ECharts instead of the built-in stat and pie panels?

The built-in panels cannot draw a KPI card with two sub-metrics, a running total against a target
with a projection, or a bullet with status bands. Business Text gives full control of the markup
for cards and headers, ECharts gives full control of the charts, and the native table stays for
detail rows.

### Do I need a database to try it?

No. The demo uses Grafana's built-in TestData data source with synthetic CSV data. To use real
data, replace the CSV targets with SQL queries that return the same columns.

### How is the run-rate projection calculated?

The actual total so far, plus the target of the remaining hours multiplied by the average
achievement of reference days (yesterday, the same weekday last week, the same day last month and
the mean of the completed days this month). See [Techniques](docs/techniques.md#run-rate-projection).

### Can I use it with ChatGPT, Gemini or another AI?

Yes. Coding agents (Claude Code, Codex, Gemini CLI, Cursor, Copilot) read `AGENTS.md` from the
repository. Chat apps get the same instructions as one file: upload `ai/context-full.md` with your
dashboard export and describe the change. The model then copies the real assets instead of
inventing its own.

### Does it support right-to-left text?

Yes. Text with the `fa` class uses the Vazirmatn font and right-to-left direction, so Persian labels sit next to
English numbers correctly.

## Contributing

Bug reports and new components are welcome. Open an issue with a screenshot and the Grafana and
plugin versions, or send a pull request that changes the assets in `theme/` or `panels/` (not the
built JSON) and passes `node --test tests/*.test.mjs`, which builds the demo and runs every panel on
sample data and on empty data.

If this kit helped you build a better dashboard, please give the repository a ⭐ so other Grafana
users can find it.

## Install the agent skill

```bash
npx skills add MostafaTabiefar/grafana-echarts-design-kit
```

This adds the skill to Claude Code, Codex, Cursor, Gemini CLI or another agent through the open [skills CLI](https://skills.sh). The skill uses this repository's tools and docs, so also clone the repository (`git clone https://github.com/MostafaTabiefar/grafana-echarts-design-kit`) and open your agent in that folder.

## License

Released under the [MIT License](LICENSE).

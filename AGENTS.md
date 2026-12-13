# AGENTS.md: Grafana ECharts design kit (gx)

These are instructions for any AI coding assistant or chat model working with this repository: Claude Code, OpenAI Codex / ChatGPT, Gemini CLI, Cursor, GitHub Copilot and others. Tool-specific files (`CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/`) only point here, and both skill copies (`.claude/skills/`, `.agents/skills/`) follow this file. Keep every rule in this file and in `docs/`.

## What this repository is

A design kit for presentation-grade Grafana dashboards. It uses three panel types:

- **Business Text** (plugin `marcusolsson-dynamictext-panel`): Handlebars templates plus JavaScript for the header, filter tabs, KPI cards, target bullets and footer.
- **Apache ECharts** (plugin `volkovlabs-echarts-panel`): JavaScript `getOption` code for trends, donuts and ranked bars.
- **Native table**, for detail rows.

A scoped CSS theme restyles Grafana itself, but only while the dashboard is open.

The source of truth is the **asset files** in `theme/` and `panels/`. `build/build_demo.mjs` assembles them into dashboard JSON, following `build/demo-spec.json`. Generated files in `examples/` are build output: never edit them by hand.

## File map

| Path | Read it when |
|---|---|
| `docs/components.md` | **Always, before building or changing a panel.** Exact data contracts, `CFG` keys, bindings and panel JSON shapes |
| `docs/design-system.md` | Choosing colours, sizes, layout and titles |
| `docs/techniques.md` | Debugging, or when you need to know how a trick works |
| `docs/validation.md` | Interpreting checker results, and what still needs a real Grafana |
| `docs/lessons-learned.md` | Building a dashboard that refreshes on its own, compares with a reference day, or is watched on a screen: freshness, partial buckets, midnight, number formats, card wording |
| `build/demo-spec.json` | Layout, variables, synthetic data and the asset binding of every demo panel |
| `build/build_demo.mjs` | How assets become panels: placeholder filling, samples, manifest |
| `panels/echarts/*.js` | ECharts components. `prelude.js` is put in front of every one of them |
| `panels/business-text/*` | Business Text templates and the bullets script |
| `theme/*` | `theme.css` (tokens + scoped overrides), `inject-theme.js`, `filters.js`, `countup.js` |
| `tools/check_panels.mjs` | Offline test of every panel's JS on sample rows, zero rows and no frames |
| `templates/REQUEST.md`, `templates/HANDOFF.md` | Missing essentials; handing off or resuming |
| `docs/working-with-ai.md` | Setting up a specific AI tool, or working from a chat app without the repository |

## Commands

```bash
node build/build_demo.mjs                                                      # -> examples/demo-dashboard.json, samples.demo.json, build-manifest.json
node tools/check_panels.mjs examples/demo-dashboard.json examples/samples.demo.json   # must report 0 failures
node --test tests/*.test.mjs                                                   # after changing assets, the spec or the builder
node build/build_ai_bundle.mjs                                                 # after changing AGENTS.md, docs/ or assets
```

You need Node.js 22+. There are no packages to install. If you cannot run commands (for example in a chat app), give the user the exact commands and the complete contents of every file to save, and mark every check you could not run as **pending**.

## Which component for what

| Need | Component | Panel type |
|---|---|---|
| Title, filters in effect, freshness pill | `header.html` + `inject-theme.js` | Business Text (first panel) |
| Filters (tabs or a dropdown) | `filters.html` + `filters.js` | Business Text, no query (or a query that fills the dropdown) |
| KPI row | `kpi-cards.html` + `countup.js` | Business Text, one panel for all cards |
| Cumulative actual vs plan, with run rate | `trend-vs-target.js` | ECharts |
| Attainment % per metric | `target-bullets.html` + `target-bullets.js` + `countup.js` | Business Text reading the trend panel |
| Share, ≤ 6 categories, one hero share | `donut.js` | ECharts |
| Share, many categories | `ranked-bars.js` | ECharts |
| Flow between steps (checkout → payment → outcome) | `sankey.js` | ECharts |
| Part-of-whole for several groups | `stacked-100.js` | ECharts |
| Biggest changes between two periods, click to filter | `dumbbell.js` | ECharts |
| Metric definitions | `footer.html` | Business Text, no query |
| Detail rows | native `table` | Table |

## Choose the task

- **New dashboard or the demo:** plan the layout on the 24-column grid (`docs/design-system.md`: header h2, tabs h1, KPI row h4, rows of h7 charts, footer h2), define every query's output to match `docs/components.md`, then add the panels and their bindings to a copy of `build/demo-spec.json` and build. Replace the CSV targets with your data source's SQL targets.
- **Existing dashboard:** inspect the actual export (nested rows included), map the requested panels to components, and patch a **copy**. Keep unrelated panels, ids, queries, variables, links, transformations, units and overrides. Don't rebuild an existing dashboard from the demo spec.
- **Rebrand or component change:** change the CSS tokens and the `C` palette in `prelude.js` together, or the one template, script or config concerned. Rebuild and check every panel that uses it.
- **Continuation:** read `work/HANDOFF.md` and the actual files, and verify the evidence instead of repeating finished work.

To put a dashboard on a live Grafana, use a preview-and-approval workflow (the sibling **grafana-dashboard-workflow** repo provides one). Finish the candidate and its checks before asking for any missing authorization.

## Rules

1. **Copy assets, don't retype them.** Change the behaviour through `CFG`, templates and tokens. Change component JS only when a feature truly needs it, and then rebuild, re-run the checker and the tests.
2. **Replace a native panel only when the request or the design calls for it.** The components above replace `stat`, `piechart`, `bargauge` and `timeseries` well, but this kit being available is not a reason to replace everything. Keep native tables for detail.
3. **Display strings and numbers are different contracts.** KPI cards take pre-formatted strings and CSS class names such as `live_cls`, so the templates stay dumb. Trend, bullets, donut and ranked bars need numbers. Keep null (not happened yet) and zero (really zero) apart.
4. **Colours carry meaning** and never change from chart to chart: accent = brand, `today` = actual, dashed grey = target, dotted `today` = run rate, green/amber/red = status only. Never use green or red for a category.
5. **Every ECharts panel handles empty frames** (`return EMPTY('…')`). **Every `afterRender` is idempotent** (guard global listeners with `if (!window.__x)`), and survives Business Text re-rendering its template (see `docs/techniques.md`).
6. **Scope Grafana chrome CSS to `body.gx-on`.** Never ship global overrides.
7. **Keep `C` in `prelude.js` in step with the `--gx-*` tokens in `theme.css`.**
8. **Synthetic data only** in `examples/`, screenshots and committed samples. Real dashboards, samples and screenshots go in `work/`, which is git-ignored. Never commit real business numbers, credentials or internal hostnames.
9. **Every chart has a title that says what is compared** and a `description` that defines the metric. Keep `footer.html` consistent with the descriptions.
10. **Report checks honestly.** The offline checker can't prove layout, real plugin behaviour or filtering. Report offline checks and visual checks in Grafana separately; pending is not passed. Work in the user's language.

## Mistakes to avoid

- Leaving `__CFG__` or `__CSS__` unreplaced, or pasting a component without `prelude.js` in front of it. Both cause errors in Grafana.
- Using `0` instead of `null` for hours that haven't happened yet. The trend line then drops flat, and "now" lands on 23:00.
- Writing `Ach Label` as anything other than `until HH:00` while the day is open. The chart then treats the day as closed.
- Giving `donut.js` a `hero` that isn't lower case.
- Giving `ranked-bars.js` a flat `colors` list. It must be `[[regex, colour], …]`.
- Two refIds on one Business Text panel. It shows a frame picker. Return one frame.
- Putting `<script>` in a Business Text `content`. It is stripped.
- Restyling Grafana through its CSS class names. They change between versions, so use `data-testid` selectors (see `docs/techniques.md`).
- Loading fonts from the internet without system fallbacks.
- Claiming that the demo's filter tabs filter its data. They set variables; the demo's static CSV doesn't change.
- Showing the clock as the freshness time. Cut today and the reference day at the newest row of the source (`docs/lessons-learned.md` 10–12).
- Drawing the running, half-filled bucket in a sparkline or stacked area, where it reads as a drop, or plotting a running total at the start of its bucket.
- Generic global names (`window.PULSE`) in panel JS. Two components overwrite each other; prefix every global with its component.
- Dynamic category labels as declared query columns. Return long rows (`time, label, value`) and pivot in `getOption`.
- Colouring a status from the raw value when the shown value is rounded (99.8 % shown as 100 % must be green).
- Adding a chart click handler without `chart.off('click')` first. `getOption` runs on every refresh, so the handlers pile up.

## When you are done

- [ ] The builder ran, and the dashboard JSON was regenerated, not hand-edited (or, for an existing dashboard, a copy was patched).
- [ ] `check_panels.mjs` reports 0 failures on sample rows, zero rows and no frames, and `node --test tests/*.test.mjs` passes.
- [ ] Every query matches its contract in `docs/components.md`.
- [ ] Colours follow the meanings above. The palette and the tokens match.
- [ ] Visual checks in Grafana are done or listed as pending.
- [ ] No real data is in `examples/`, samples or screenshots.
- [ ] If you changed `AGENTS.md`, `docs/` or assets, you re-ran `node build/build_ai_bundle.mjs`.

# Component reference

The exact contract of every component: which panel type it uses, what goes into the panel, what the query must return, and the config (`CFG`) it takes. Everything here is taken from the source files. If this page and a source file disagree, the source file is right; fix this page.

Two placeholders are filled in by the builder (`build/build_demo.mjs`):

| Placeholder | Found in | Replaced with |
|---|---|---|
| `__CFG__` | every file in `panels/echarts/`, `panels/business-text/target-bullets.js` | `JSON.stringify(config)`: the component's config object |
| `__CSS__` | `theme/inject-theme.js` | `JSON.stringify(theme.css)`: the whole stylesheet as a JS string |

A panel whose code still contains `__CFG__` or `__CSS__` was not built. It will throw a syntax error in Grafana. The builder refuses to write such a panel.

## How the builder binds assets

`build/demo-spec.json` holds the dashboard (layout, variables, targets and panel options without code) and one **binding** per panel id. `build/build_demo.mjs` reads the assets from disk and fills each panel in:

| Binding | Panel type | What the builder does |
|---|---|---|
| `{ "chart": "trend-vs-target.js", "config": { … } }` | ECharts | `getOption` = `prelude.js` + the chart file, with `__CFG__` filled in |
| `{ "content": "panels/business-text/….html", "after": ["…js", …], "config": { … } }` | Business Text | `content` = the template; `afterRender` = the `after` files joined in order, with `__CFG__` / `__CSS__` filled in |
| `"emptyIsContent": true` | Business Text without data | `defaultContent` = `content`, so the panel shows its template when it has no query |

The builder also writes `examples/samples.demo.json` (synthetic frames for every panel, following `-- Dashboard --` reuse) and `examples/build-manifest.json` (bindings and hashes). It builds the synthetic demo only: to restyle an existing dashboard, patch a copy of that dashboard instead.

---

## Panel JSON shapes

These are the shapes the builder produces. Start from a panel in `build/demo-spec.json` instead of hand-writing panel JSON.

**Business Text** (`type: "marcusolsson-dynamictext-panel"`)

```json
{
  "id": 3, "type": "marcusolsson-dynamictext-panel", "title": "", "description": "",
  "gridPos": {"x": 0, "y": 3, "w": 24, "h": 4},
  "datasource": {"type": "...", "uid": "..."}, "targets": [ ... ],
  "options": {
    "content": "<Handlebars template>",
    "defaultContent": "<shown when there is no data>",
    "afterRender": "<JavaScript>",
    "renderMode": "allRows",
    "helpers": "", "styles": "", "contentPartials": [], "editors": [], "externalStyles": [],
    "editor": {"format": "none", "language": "html"}, "status": "", "wrap": false
  }
}
```

- `renderMode: "allRows"` renders the template once, with `data` = every row of the **first** frame. Templates loop over it with `{{#each data}} … {{/each}}`.
- `afterRender` runs after **every** render, so it must be idempotent.
- `<script>` in `content` is stripped. All JS goes in `afterRender`.

**Apache ECharts** (`type: "volkovlabs-echarts-panel"`)

```json
{
  "id": 4, "type": "volkovlabs-echarts-panel", "title": "Orders · running total vs target",
  "description": "What the metric means.", "gridPos": {"x": 0, "y": 7, "w": 8, "h": 7},
  "datasource": {"type": "...", "uid": "..."}, "targets": [ ... ],
  "options": {
    "editorMode": "code",
    "getOption": "<prelude.js + component file, __CFG__ filled in>",
    "map": "none", "renderer": "canvas", "editor": {"format": "none"},
    "themeEditor": {"config": "{}", "name": "default"}
  }
}
```

- `getOption` is the body of a function `(context) => option`. It must `return` the option object.
- The builder always puts `panels/echarts/prelude.js` in front of the component file. Component files use `F`, `FB`, `C`, `AX`, `TIP`, `fmt0`, `EMPTY`, `SANS` and `MONO` from it.

**Reusing another panel's query** (`-- Dashboard --` data source)

```json
"datasource": {"type": "datasource", "uid": "-- Dashboard --"},
"targets": [{"refId": "A", "datasource": {"type": "datasource", "uid": "-- Dashboard --"}, "panelId": 4}]
```

---

## Header: `panels/business-text/header.html` + `theme/inject-theme.js`

- Panel: Business Text, bare, full width, h2. **It must be the first panel** (top of the dashboard), because its `afterRender` injects the theme.
- `afterRender`: `theme/inject-theme.js` with `__CSS__` filled in.
- Query: **one row** with these columns, all strings:

| Column | Example | Meaning |
|---|---|---|
| `filter` | `Today` | period filter in effect |
| `period` | `Jan 15` | the date or range shown |
| `channel` | `All` | second filter in effect |
| `live_cls` | `''` | freshness class: `''` (fresh), `late`, `stale` or `closed` |
| `live_txt` | `LIVE` | text in the pill |
| `data_to` | `13:58` | time of the newest row |
| `tip` | `data lag 2 min` | tooltip on the pill |

The title and subtitle (`Live <span>Sales</span>`, the `<p>`) are fixed text in the template. Edit them there.

## Filter tabs: `panels/business-text/filters.html` + `theme/filters.js`

- Panel: Business Text, bare, full width, h1, directly above the panels it controls.
- **No targets.** Set `defaultContent` = `content` (in the spec: `"emptyIsContent": true`).
- `afterRender`: `theme/filters.js`.
- Markup: each group is `<span class='gx-tabs' data-var='VARNAME'>` holding `<button data-v='VALUE'>Label</button>`. Use `data-v='$__all'` for "All".
- Each `VARNAME` must exist as a dashboard variable. Hide it (`hide: 2`) only when the tabs really replace the variable control. Its options must include every `data-v` value. Set `includeAll: true` if a button uses `$__all`.
- A click sets the variable through the URL (`locationService.partial`). The active tab follows the URL.
- A dropdown works the same way: `<select class='gx-sel' data-var='VARNAME'>` with one `<option value='…'>` per value. Fill it from the panel's query (`{{#each data}}<option value='{{v}}'>{{label}}</option>{{/each}}`, then the panel needs that query and no `emptyIsContent`) or write the options in the template. A change sets the variable; the selected option follows the URL.

## KPI cards: `panels/business-text/kpi-cards.html` + `theme/countup.js`

- Panel: Business Text, bare, full width, h4. One panel draws every card.
- `afterRender`: `theme/countup.js`.
- Query: **one row** of **pre-formatted strings** (`"1,184"`, `"91.4%"`, `"+4.5%"`). The template does no maths.
- Demo columns: `orders, disc_orders, items_per_order, revenue, net_share, rev_per_item, items, returned, aov, aov_lw, aov_delta, discount, disc_share, disc_avg`. Rename them to your metrics, and keep the template and the query in step.
- Structure of one card (keep it exactly; the CSS depends on it):

```html
<div class='gx-kpi main'>                       <!-- 'main' = accent card; omit for a plain card -->
  <div class='top'><span class='ic'><svg …24×24 stroke icon…></svg></span>
    <span class='lb'>Label<small>unit</small></span></div>
  <div class='num'>{{value}}</div>
  <div class='subs'><div><span>Sub label 1</span><b>{{sub1}}</b></div><div><span>Sub label 2</span><b>{{sub2}}</b></div></div>
</div>
```

- Exactly two sub-metrics per card. The count-up animates the text of `.num` and `.pc` elements: an optional sign, a number with optional commas and decimals, an optional `K`/`M`/`B`/`%`, then any suffix.

## Trend vs target: `panels/echarts/trend-vs-target.js`

- Panel: ECharts, w8 h7.
- `CFG`:

| Key | Type | Meaning |
|---|---|---|
| `a` | string | column with the actual per hour |
| `t` | string | column with the target per hour |
| `sc` | number | multiplier applied to both (1, or 0.001 to show thousands) |
| `u` | string | unit appended to labels (`""`, `"$"`) |
| `rr` | string, optional | metric name used to find the `RR <rr>` columns (see below) |

- Query: one frame with one row per hour:

| Column | Type | Rule |
|---|---|---|
| `Hour` | int 0–23 | required. The panel finds the frame by this column name. |
| `<a>` | number or null | **null for hours that haven't happened yet**. The last non-null hour is "now". |
| `<t>` | number | target of that hour, for all 24 hours |
| `Ach Label` | string, read from row 0 | `"until HH:00"` while the day is open (for example `"until 14:00"`). Any other value, such as `""`, means the day is closed. |
| `RR <rr>` | number, row 0, optional | average achievement of the reference days, as a ratio (0.97 = 97 %) |
| `Y <rr>`, `W <rr>`, `PM <rr>`, `CM <rr>` | number, row 0, optional | yesterday, last week, last month, month average. Shown in the tooltip as the RR basis. |

- Put the `RR` columns on the hourly frame (value in row 0, null below). The bullets panel can then read them too.
- Run rate: while the day is open, the projection starts from the last non-null hour. Incomplete hours are null, so that is the last **completed** hour. Projection = actual so far + remaining target × the reference achievement (`RR <rr>`); without it, today's own attainment so far is used. A closed day has no projection.
- When the target and RR end labels would overlap, the lower one is pushed down. This uses `context.panel.chart.getHeight()`.
- Empty data shows "No hourly target for this filter".

## Target bullets: `panels/business-text/target-bullets.js` + `theme/countup.js`

- Panel: Business Text, w8 h7, pointed at the trend panel with `-- Dashboard --`.
- `content`: `panels/business-text/target-bullets.html` (`<div class='gx gx-bare-marker'><div class='gx-tg'></div></div>`).
- `afterRender`: `target-bullets.js` (with `__CFG__` filled in), then `theme/countup.js` appended.
- `CFG`:

```json
{ "metrics": [ {"nm": "Orders", "a": "Actual", "t": "Target", "rr": "Orders"} ], "good": 90, "ok": 70 }
```

  `nm` is the label, `a`/`t` are the same columns as the trend panel, `rr` is optional. `good`/`ok` are the colour thresholds in %.
- Reads `context.data`: the rows of the **first** frame. They are the same hourly rows as the trend panel.
- Achievement = actual ÷ target over completed hours only. The track runs from 0 to 125 %, with a tick at 100 %.
- Business Text 6 can re-render the template right after `afterRender`. The script repaints whichever `.gx-tg` is current and keeps one `MutationObserver` per panel, so keep that logic when you change it (see `techniques.md`).

## Donut: `panels/echarts/donut.js`

- Panel: ECharts, w8 h7. Use it for ≤ 6 categories with one share that matters most (the hero).
- Query: frame 0 with a name column and a value column, one row per category.
- `CFG`:

```json
{ "name": "Status", "value": "Orders", "hero": "delivered", "heroLabel": "delivered", "unit": "orders",
  "map": { "delivered": ["Delivered", "#4ade80", 1], "pending": ["Pending", "#c7c7cc", 2] } }
```

  `map` maps a raw key to `[label, colour, order]`. A key is matched as-is, then lower-cased. Unmapped keys get grey and go last. **`hero` must be lower case**, because it is compared with the lower-cased key.

## Ranked bars: `panels/echarts/ranked-bars.js`

- Panel: ECharts, w8 or w6, h7. Use it for many categories.
- Query: frame 0 with a name column, a count column, and optionally a share column (0–1). Without a share column, the share is count ÷ total.
- `CFG`:

```json
{ "name": "Channel", "count": "Orders", "share": null, "unit": "orders",
  "colors": [["^app", "today"], ["^web", "accent"], ["partner", "#a352cc"]] }
```

  `colors` is a list of `[regex, colour]`, matched case-insensitively against the name. The first match wins. A colour is a palette key (below) or a hex value. Anything unmatched is grey.
- Rows that don't fit the panel height are folded into one "Other (n)" row.

## Extra charts: `sankey.js`, `stacked-100.js`, `dumbbell.js`

Not in the demo dashboard. Bind them like any chart (`{ "chart": "sankey.js", "config": { … } }`); `tests/components.test.mjs` runs each one on synthetic, zero-row and no-frame data.

**Sankey** (`sankey.js`): where a population goes, step by step. Frame 0 has one column per step and a count column; each row is one path (`Checkout → Failed → Paid on retry`, 90). Links between consecutive steps are summed; an empty step ends the path. A node name must not repeat in two steps (ECharts needs a graph without cycles: write "Paid" and "Paid on retry", not "Paid" twice).

```json
{ "steps": ["Start", "First try", "Outcome"], "value": "Users", "colors": [["^paid", "good"], ["lost", "bad"]] }
```

**100 % stacked bars** (`stacked-100.js`): how each group splits into parts. Frame 0 has a group column and one numeric column per part. `parts` is `[column, colour]` in stack order; `label` names the one part whose share is written inside its bar. The legend hides below 520 px.

```json
{ "group": "Channel", "parts": [["Paid first try", "good"], ["Paid on retry", "today"], ["Lost", "bad"]], "label": "Lost" }
```

**Dumbbell** (`dumbbell.js`): the biggest changes between two periods. Frame 0 has a name, a previous value and a current value, sorted by the query (biggest change first). Green = better, red = worse (`higherIsBetter` decides which). `log: true` puts the values on a log axis (rows with a value ≤ 0 are dropped). `clickVar` sets that dashboard variable to the clicked row's name.

```json
{ "name": "Job", "before": "Before", "after": "After", "unit": "min", "log": true, "higherIsBetter": false, "clickVar": "job" }
```

## Footer: `panels/business-text/footer.html`

- Panel: Business Text, bare, full width, h2. No targets, `defaultContent` = `content`.
- One `<span><b>Term</b>definition</span>` per metric. Keep the definitions in step with the panel `description`s.

---

## Data rules that apply to every component

- **Display strings and numbers are different contracts.** KPI cards take pre-formatted strings; trend, bullets, donut and ranked bars need numeric fields. If a value is both shown and used for maths or sorting, return it twice.
- **Null is not zero.** Null = not happened yet; zero = really zero; a missing row = no category. Keep them apart in SQL.
- `FB(name)` finds a frame by a column it must contain; `F(i)` takes a frame by index. Prefer `FB` when a query returns several frames.
- Reuse a heavy query with `-- Dashboard --` (demo panels 5 and 6 read panel 4) only when the frame, grain and filters match what the consumer expects. Keep the source panel ids.
- Plugin option fields and Grafana's DOM change between versions. Check the target Grafana before relying on a detail; the offline checker can't prove it.

## Palette keys (`C` in `prelude.js`)

`accent #7c5cff` · `today #38bdf8` · `target #c7c7cc` · `good #4ade80` · `warn #f2c94c` · `bad #f87171` · `gray #636366` · `gray2 #8e8e93` · `muted #8e8e93` · `ink #f5f5f7` · `ink2 #c7c7cc` · `grid #1c1c1f` · `axis #2c2c30`

These must match the `--gx-*` tokens in `theme/theme.css`. When you change one, change the other. What each colour means is in [design-system.md](design-system.md).

## Theme CSS classes

| Class | Effect |
|---|---|
| `gx` | root wrapper of every template |
| `gx-bare-marker` | put it in a template to make the enclosing panel transparent and borderless |
| `gx-empty` | muted "no data" text |
| `gx-up` / `gx-dn` | added by the count-up for a green or red flash |
| `body.gx-on` | added while the dashboard is open. Every Grafana chrome override is scoped to it. |

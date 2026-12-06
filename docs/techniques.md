# Techniques and gotchas

## Business Text (Handlebars + JS)

- **Theme injection.** The first panel's `afterRender` writes one `<style id="gx-theme">` into `<head>`. It rewrites the style on every render, so an open TV tab picks up new CSS after a refresh, without a reload.
- **Scoped chrome overrides.** Grafana is a single-page app, so global CSS leaks into every dashboard opened later in the same tab. Prefix all chrome overrides with `body.gx-on`, and toggle the class from `locationService.getHistory().listen()` by comparing the path to `/d/<uid>`.
- **Restyle Grafana through stable test ids**, not class names, which change between versions:
  - `section[data-testid^="data-testid Panel header"]`
  - `[data-testid="data-testid dashboard controls"]`
- **Page background.** Find the element whose computed background is Grafana's dark canvas (`rgb(17, 18, 23)`) and is wider than 900 px, and tag it. Re-run at 0, 800 and 2500 ms, because Grafana renders progressively.
- **Bare panels.** Put `class='gx-bare-marker'` in a template, and JS adds `.gx-bare` to the enclosing `<section>`. That makes the panel transparent and borderless.
- **Padding killers with `:has()`:** `section:has(.gx-kpis) .dt-row { padding: 0 }`.
- **Panels that need no data** (filter bar, footer) have no targets, and `defaultContent` = `content`.
- **In-panel filters.** Buttons call `locationService.partial({'var-x': v}, true)`. The real variables stay hidden (`hide: 2`). A MutationObserver re-marks the active tab from the URL.
- **Count-up.** Parse the text node (`sign, number, K/M/B/% unit, suffix`), keep the last value per panel and element index on `window`, then animate for 900 ms with ease-out and flash once.
- **Freshness pill.** The query decides the class (`''` / `late` / `stale` / `closed`) from the lag of the newest row, and the CSS does the rest.
- **When Handlebars can't compute something**, build the markup in `afterRender` from `context.data` (rows of the first frame), then run the count-up.

**Gotchas**
- Business Text sanitises `content`. Inline `style` and SVG survive, but `<script>` does not, so all JS goes in `afterRender` or `helpers`.
- `afterRender` runs on **every** refresh, so global listeners must be idempotent: `if (!window.__x) { … }`.
- Business Text (seen on v6.1 with Grafana 13) can **re-render the template right after `afterRender`**, replacing the node you just filled with a fresh empty one, without calling `afterRender` again. Markup you inject must survive that: look the node up again when you paint, and keep one `MutationObserver` per panel `<section>` that repaints when the node is replaced (see `target-bullets.js`). Offline checks cannot catch this; only a real Grafana can.
- `context.data` holds the rows of the first frame only. Field names with spaces or `#` are plain object keys.
- A query with two refIds makes Business Text show a frame picker. Return one frame, or merge the frames in SQL.
- Fonts loaded with `@import` from Google Fonts may be blocked for some users, so always keep system fallbacks in the font stacks.

## ECharts (`getOption`)

- `getOption` must `return` the option object. Use `context.echarts.graphic.LinearGradient` for gradients.
- **Frames:** `F(i)` reads frame *i* as `{field: values[]}`. `FB(name)` finds the frame that *has* a field. Use `FB` when a panel reads another panel's results through `-- Dashboard --`, because several frames may arrive and the order is not guaranteed.
- **Always handle empty data** with `if (!rows.length) return EMPTY('No data')`. A new day, a narrow filter or a slow query all produce empty frames.
- **Responsive:** `context.panel.chart.getWidth()` and `getHeight()` decide the legend position, label density and how many bars fit.
- **Labels instead of legends:** use `markPoint` with a 1 px symbol at the last point, with a text label.
- **"Now":** use a `markLine` at the last completed hour and an `effectScatter` ripple on the last point.
- **Colour by meaning in JS** (regex on the category name, mapped to palette keys), not from a SQL colour column.

## Run-rate projection

```
RR(end of day) = actual through the last completed hour
               + target of the remaining hours × average achievement of reference days
```

The reference days are yesterday, the same weekday last week, the same day last month, and the mean of the completed days this month. Each achievement is the day actual divided by the day target. When no reference is available, today's own attainment so far is used instead. The SQL side is in the companion repo **mssql-kpi-sql-patterns**.

## Tables (native)

- Use `cellHeight: sm` and no footer.
- Use the `organize` transformation to hide helper columns and rename the rest.
- Use `color-text` cells with a neutral band, for example ±3 %, so small changes stay grey.
- Use `gauge` cells (basic, value as text) for 0–1 shares.

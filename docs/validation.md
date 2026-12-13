# Validation and limits

```sh
node build/build_demo.mjs
node tools/check_panels.mjs examples/demo-dashboard.json examples/samples.demo.json
node --test tests/*.test.mjs
```

The synthetic tests cover deterministic build output, `ranked-bars` colour pairs, ten panels, hidden variables, numeric/null contracts, shared sources 4 → 5/6, CSV parsing, file outputs, all ten scripts under populated/zero-row/no-frame data, the three extra charts (`tests/components.test.mjs`), the last-completed-hour projection and theme navigation under `/grafana` subpaths.

The checker visits nested rows and requires explicit sample mappings for supported plugins. It awaits returned promises, invokes representative formatter callbacks and checks suspicious text/nonfinite option numbers. Missing samples and script exceptions fail. It runs **trusted local code with Node privileges**, not a sandbox for untrusted attachments. The DOM stub cannot validate full Handlebars, CSS/layout, actual Grafana/plugin APIs, timers, interactions or all callback parameters. Optional undefined properties are allowed; suspicious literal text can be a false positive. Diagnose such failures with a targeted fixture or real browser evidence rather than suppressing them.

Before calling a dashboard visually complete, inspect import, missing plugins, actual render, 1920-wide and narrow layouts, tooltips, color/contrast, font fallback, filter-variable state, real query filtering, refresh idempotence, and navigation to an unrelated dashboard. Theme background detection and test-id selectors are environment-sensitive. Without access, record these as pending. Do not claim that the demo's static CSV changes with its filter tabs.

The kit does not validate SQL, authenticate to Grafana, create remote previews or publish dashboards. For real-data edits, verify query/alias/unit semantics and server behavior through the authorized workflow available in that session. The demo was checked in a real Grafana 13.3.2 with Business Text 6.1.0 and Apache ECharts 7.1.0, before the run-rate anchor and subpath fixes, which are covered by offline tests only; other versions need their own visual check, and offline success alone proves no compatibility.

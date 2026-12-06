---
name: grafana-design-kit
description: Build or restyle Grafana dashboards with the gx design kit — Business Text (Handlebars/CSS/JS) KPI cards, headers, filter tabs and target bullets plus Apache ECharts trends, donuts and ranked bars, with a scoped theme. Use when asked to make a Grafana dashboard look polished or presentation-ready, add KPI cards, cumulative-vs-target charts or run-rate projections, rebrand the kit, or replace stat/pie/bar-gauge panels.
---

# gx design kit

The repository root is three folders above this skill (it holds `AGENTS.md`, `theme/`, `panels/` and `build/`). Run every command from that root and follow [AGENTS.md](../../../AGENTS.md): it is the single source of truth for every AI tool. This skill is the short task checklist. It needs the whole repository, so don't copy this folder on its own.

## Steps

1. **Choose the task** (new dashboard, existing dashboard, rebrand, continuation) as described in AGENTS.md. If essentials are missing, use [templates/REQUEST.md](../../../templates/REQUEST.md) and ask for them together.
2. **Pick components and read their contracts** in [docs/components.md](../../../docs/components.md): the query output, the `CFG` keys and the binding. Read [docs/design-system.md](../../../docs/design-system.md) for layout and colour, and [docs/techniques.md](../../../docs/techniques.md) only when you change how a component works. For a dashboard that refreshes on its own or compares with a reference day, read [docs/lessons-learned.md](../../../docs/lessons-learned.md).
3. **Make the change in the sources**: the assets in `theme/` and `panels/`, and the bindings in `build/demo-spec.json` (or a copy of it). For an existing dashboard, patch a copy of the user's export in `work/`. Copy assets; never retype them from memory.
4. **Build and check**: `node build/build_demo.mjs`, then `node tools/check_panels.mjs examples/demo-dashboard.json examples/samples.demo.json`. After changing assets, the spec or the builder, run `node --test tests/*.test.mjs`. Fix every failure.
5. **Look at it in Grafana** when you can: import, real render, 1920-wide and narrow layouts, tooltips, filters, refresh, and navigating to another dashboard. Otherwise list these as pending. Read [docs/validation.md](../../../docs/validation.md) for what the offline checks can't prove.
6. **Deliver** the files, the meaningful changes and the check results. To publish to a live Grafana, use a preview-and-approval workflow. Keep `work/HANDOFF.md` (from [templates/HANDOFF.md](../../../templates/HANDOFF.md)) up to date when the work continues later.

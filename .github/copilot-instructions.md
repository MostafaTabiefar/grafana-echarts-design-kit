# Copilot instructions

Before making any change, read `AGENTS.md` at the repository root and follow it. It is the single source of truth for every AI tool in this repository. Also read `docs/components.md` before building or changing a panel.

The essentials, in case you can only see this file:
- Edit the assets in `theme/` and `panels/` and the bindings in `build/demo-spec.json`, never the generated JSON in `examples/`. Rebuild with `node build/build_demo.mjs`.
- Test with `node tools/check_panels.mjs examples/demo-dashboard.json examples/samples.demo.json` and `node --test tests/*.test.mjs`.
- Use synthetic data only in examples, samples and screenshots.

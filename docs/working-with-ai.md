# Working with AI tools

Every AI tool reads the same instructions: [AGENTS.md](../AGENTS.md), with the component contracts in [components.md](components.md). The tool-specific files only point to them, so the rules can't drift apart. Open the repository root as the workspace (or upload a bundle, for chat apps) and describe what you want.

| Tool | What it reads | How to start |
|---|---|---|
| **Claude Code** | `CLAUDE.md` (imports AGENTS.md) and the skill in `.claude/skills/grafana-design-kit/` | Open the folder and ask, or type `/grafana-design-kit` |
| **OpenAI Codex** (CLI, IDE, cloud) | `AGENTS.md` and the skill in `.agents/skills/grafana-design-kit/` | Open the folder and ask, or mention `$grafana-design-kit` |
| **Gemini CLI** | `GEMINI.md` (imports AGENTS.md) | Open the folder and ask |
| **Cursor** | `.cursor/rules/grafana-design-kit.mdc` (always applied; includes AGENTS.md and components.md) | Open the folder and ask in Agent mode |
| **GitHub Copilot** | `.github/copilot-instructions.md` and `AGENTS.md` | Ask in Copilot Chat or agent mode |
| **Other agents** (Aider, Windsurf, Zed, Jules, …) | `AGENTS.md` | Point the agent at `AGENTS.md` if it doesn't read it by itself |
| **Chat apps** (ChatGPT, Claude.ai, Gemini) and API or local models | `ai/context-lite.md` or `ai/context-full.md` | Upload one file, see below |

The two skill copies are identical; `tests/ai.test.mjs` fails if they drift apart.

## Three ways to work

**Synthetic starter.** Edit the assets in `theme/` and `panels/`, and the layout, configs, bindings and CSV data in `build/demo-spec.json`. `node build/build_demo.mjs` writes three files to `examples/`: the importable dashboard, sample frames for the checker and a manifest of bindings and hashes (`--out <folder>` writes them elsewhere). It doesn't connect to Grafana. It refuses missing bindings, missing shared sources, dependency cycles, unfilled placeholders and syntax errors.

**Existing dashboard.** Inspect the user's export (nested rows included), find the requested panels by id and note their data contracts. Patch a copy in `work/`: keep data sources, SQL, links, variables, overrides, transformations, grid positions and native panels outside the request. Use only the assets you need. Never run the demo builder over an export or replace it with the ten-panel demo. Write synthetic samples for the changed panels and run the checker on them. To publish to a live Grafana, use a preview-and-approval workflow such as the sibling **grafana-dashboard-workflow** repo; without one, deliver importable JSON and list the server steps as pending.

**Continuation.** Read `work/HANDOFF.md` (from [templates/HANDOFF.md](../templates/HANDOFF.md)), check the actual files, hashes and outputs, and continue from the first unfinished step.

## Example request in a coding agent

```text
Follow AGENTS.md. Restyle work/sales.json with the kit: replace the three stat panels at the top with
one KPI-cards panel and turn panel 7 into a trend vs target. Keep every other panel as it is. Write
synthetic samples, run the checker and tell me what still needs a check in Grafana.
```

## Chat apps without the repository

A chat app doesn't install skills from attachments and can't open your Grafana. Give it the kit as one file instead:

| File | Contains | Use it when |
|---|---|---|
| `ai/context-lite.md` | AGENTS.md, component contracts, design system | The model has a short context, or you only need advice and small edits |
| `ai/context-full.md` | Everything in lite plus every asset, the builder, the spec and the checker | The model should write panels: it copies the real code instead of inventing it |

Upload the file together with your dashboard export (remove anything confidential first) and write:

```text
This file holds my Grafana design kit. Follow its AGENTS.md section and copy the kit's assets
verbatim; never write your own versions. Make the change in a copy of the attached export, run
whatever checks you can, and list every check you could not run as pending.
Change: [describe the change]
```

You can also use either file as the system prompt for an API or a local model.

## Rebuilding the bundle

The bundle files are generated from `AGENTS.md`, `docs/`, `templates/`, the assets, the builder and the checker. After changing any of them:

```bash
node build/build_ai_bundle.mjs           # writes ai/context-lite.md and ai/context-full.md
node build/build_ai_bundle.mjs --check   # exit 1 if they are out of date (the tests run this too)
```

## Instruction file formats

| Format | Docs |
|---|---|
| AGENTS.md | https://agents.md/ and https://developers.openai.com/codex/guides/agents-md |
| Codex skills | https://developers.openai.com/codex/skills |
| Claude Code memory and skills | https://code.claude.com/docs/en/memory and https://code.claude.com/docs/en/skills |
| Gemini CLI context files | https://geminicli.com/docs/cli/gemini-md/ |
| Cursor rules | https://docs.cursor.com/context/rules |
| Copilot repository instructions | https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions |

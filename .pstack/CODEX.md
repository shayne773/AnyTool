# Using pstack in AnyTool

This repository carries Lauren Tan's [pstack 0.15.51](https://github.com/cursor/plugins/tree/21fd23b108e61ccfbc99f48a07a3168dbec8e052/pstack) under [upstream/](upstream/). The source is the complete `pstack/` directory at commit `21fd23b108e61ccfbc99f48a07a3168dbec8e052` (Git tree `defc4895e1ba72b7192d051a9560ee9d0c6ad363`), including its [MIT license](upstream/LICENSE). This adapter is specific to AnyTool. Upstream documents Cursor and Claude Code installation. Codex uses this checkout's AGENTS.md and project skills without a global install.

Open Codex from the AnyTool repository in a fresh session. Try these prompts.

- `$poteto-mode Investigate how search and categories interact. Read only.`
- `$poteto-mode Implement PNG export for the QR generator and verify the downloaded file.`
- `$poteto-help Which playbook fits a layout regression?`
- `$setup-pstack Change my reasoning budget.`
- `$verify-anytool Check the favorites flow.`

## Adapter

1. Resolve references relative to the original file in `.pstack/upstream`. For a named skill read `upstream/skills/<name>/SKILL.md` here. For playbooks read `upstream/skills/poteto-mode/playbooks/<name>.md`. Read the referenced principles as needed. The full catalog is in [the plugin guide](upstream/README.md). The three pstack entry skills and AnyTool verification appear directly under `.agents/skills`. Other skills run through these entry points or by explicit name in a prompt.
2. Use [models.md](models.md) instead of the global Cursor rule for every pstack role. This file is loaded by project instruction. The small budget lowers xhigh to medium and high to low. Pass the model and effort separately only when supported and authorized. Recheck availability when sessions change. If overrides are unavailable, inherit the session model and disclose the difference. These preferences do not reset the active chat's reasoning setting.
3. Map Cursor Task to an authorized Codex subagent, AskQuestion to the host question mechanism, and Grep/Glob to ripgrep. Supply the original worker and agent brief paths from this checkout. Follow host restrictions on delegation, model choice and working directories. If delegation is unavailable, complete the work locally, review the diff separately and report which independent checks were skipped. Never describe same-model runs as independent vendors.
4. For web UI verification use `$verify-anytool`. For CLI work use the real command. For Cursor-only services such as Bugbot or automations, report missing coverage. The bundled automation templates are inactive. Keep external actions within the user's authorization.
5. Choose a playbook by goal. For a feature, identify the data shape, implement a small change and inspect the resulting behavior. For a bug, reproduce the symptom and verify the root cause. Use the investigation playbook for read-only questions. Keep the user's requested stopping point even when a playbook continues to shipping.

## Maintenance

To refresh, inspect the new upstream commit and export just its `pstack/` tree into a fresh directory with `git archive`. Compare it with `upstream/`, review changed scripts and instructions, then replace the snapshot as a unit, including deletions. Record the new commit, tree and version here. Check role names against [setup-pstack](upstream/skills/setup-pstack/SKILL.md) and rerun `$setup-pstack` if they change. Keep the adapter, preferences and AnyTool verification outside the snapshot.

For native Cursor use the upstream `/add-plugin pstack` and `/setup-pstack` commands in Cursor itself. Cursor can also read the project verification skill via `.cursor/skills/verify-anytool`.

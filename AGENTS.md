# AnyTool

Use the existing checkout. Each cloud task is isolated. Create a worktree only when the user requests one. Use Node 24, `npm ci` and `npm run dev`. The browser UI lives at the Vite root.

## pstack for Codex

For engineering work, use the project pstack workflow. Read [.pstack/CODEX.md](.pstack/CODEX.md) and [.pstack/models.md](.pstack/models.md) before choosing a playbook. Start with `.agents/skills/poteto-mode/SKILL.md` for feature work, debugging, refactoring or investigation. Keep simple questions direct.

Treat explicit `/name` or `$name` pstack requests as local skill requests. Prefer `.agents/skills/<name>/SKILL.md`, then `.pstack/upstream/skills/<name>/SKILL.md`. Use only names present in those directories. The project adapter applies to nested skills too. For browser verification use `$verify-anytool`.

Respect the user's scope, permissions and host instructions throughout. Bundled playbooks do not grant permission to delegate, access unrelated history, commit, publish, message anyone, or change settings. Distinguish implemented UI from the planned tools shown in its preview dialogs.

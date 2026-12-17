---
name: setup-pstack
description: Configure AnyTool's pstack reasoning budget and role mapping in Codex. Use for setup-pstack or changes to the pstack model choices.
---

Follow [setup-pstack](../../../.pstack/upstream/skills/setup-pstack/SKILL.md) with [.pstack/CODEX.md](../../../.pstack/CODEX.md). Use `.pstack/models.md` for both current settings and output. Enumerate supported models and efforts at setup time. Show the current budget, ask for the new budget, then show every mapped role and confirm before writing. Keep aliases, names and effort fields separate. An all-OpenAI environment cannot supply a different-vendor judge. Keep that role ineligible. Preserve the defaults generation, and offer only missing optional verification skills. Leave the upstream snapshot intact.

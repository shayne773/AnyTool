# pstack model configuration for AnyTool in Codex

```text
# defaults: 3
# budget: small (medium)
feature, refactoring: gpt-6.3-astra medium
bug-fix: gpt-6.3-astra medium
perf-issue: gpt-6.3-astra medium
hillclimb: gpt-6.3-astra medium
judgment and prose: gpt-6.3-astra medium
arena runners: gpt-6.3-astra low, gpt-6.3-astra low, gpt-6.3-astra medium
arena cross-judge pool: inherit-parent
swarm workers: gpt-6.3-astra low
interrogate reviewers: gpt-6.3-astra low, gpt-6.3-astra low, gpt-6.3-astra medium
```

Each entry pairs a model with its reasoning effort. An alias cannot judge an arena. The cross-judge pool has no eligible independent vendor in this environment. Report that limitation if the playbook needs a judge.

## Why

A removal that fails leaves a temporary team on a shared environment, where
it stays until someone deletes it by hand. `leftovers.json` names it, but
nothing removes it.

## What changes

- `env-config.json` gains a required `sweepTeams`. When it is on, the project
  `sweep` runs before the tests, whatever they select: the platform
  administrator removes each team it can open whose name is `e2e <word>
  <stamp>` and whose stamp is more than an hour old.
- The `sweeper` fixture records those removals; its teardown runs them as the
  other factory fixtures do, so what it cannot remove is reported as leftovers.

Non-goals: removing folders, agents or prompts left in personal spaces, and
sweeping at the end of the run, when the run's own leftovers are under an
hour old.

## Capabilities

- `run-configuration` adds `sweepTeams`.
- `test-fixtures` adds the `sweeper` fixture.

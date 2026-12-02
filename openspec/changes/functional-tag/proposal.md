## Why

A shared pre-production environment runs whatever selection the command
line gives it. A run without `--grep @preprod` also selects cases that depend
on, or change, the platform's settings. Their failures report the
environment's configuration, not whether Fred works, and their changes reach
the environment's users.

## What changes

- `env-config.json` gains a required `includeTags`, the project's `grep`: when
  it holds tags, only the cases carrying one of them are selected, whatever
  the command line asks.
- A `@functional` tag marks the reviewed cases that check Fred works with the
  dedicated accounts and their own resources, whatever the platform's
  settings. One case carries it: a team admin sees the name of a team the
  case created.

Non-goals: classifying the other cases, reporting resources left after a
failed removal, and new cases. Each is a later change.

## Capabilities

- `run-configuration` adds `includeTags` to `env-config.json`.
- `test-files` defines the `@functional` tag and its review.

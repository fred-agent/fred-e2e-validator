## Why

On a shared pre-production environment, a removal that fails leaves a team,
a folder, an agent or a prompt behind. Today only the test's failure, "1
cleanup operation failed.", tells of it: nothing lists what was left, nor
where, across the run.

## What changes

- Each failed removal attaches a `leftover`: the removal's title, the account
  and the error. The step filter keeps it, redacted.
- A reporter writes `leftovers.json` at the end of every run, empty when
  everything was removed, and names it on the terminal when it is not.
- The Zephyr CSV ends with a test, "Every resource the tests created is
  removed", that fails with one step per thing left behind.

Non-goals: removing what earlier runs left behind, and notifying outside the
reports. Each is a later change or out of scope.

## Capabilities

- `run-reporting` reports what the removals left behind.

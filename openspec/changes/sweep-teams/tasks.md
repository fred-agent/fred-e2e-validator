## 1. Sweep

- [x] 1.1 List the teams the signed-in account can open from the bootstrap, in the Fred API adapter.
- [x] 1.2 Add the `sweeper` fixture and the setup file `tests/cleanup/sweep.setup.ts`, and the required `sweepTeams` that declares the project `sweep` as a dependency of the tests. Use [project dependencies](https://playwright.dev/docs/test-projects#dependencies).
- [x] 1.3 Document the key in the README, the architecture and the Podman guide, and add it to the chart's required keys and the local release.

## 2. Verification

- [x] 2.1 With `sweepTeams` off, discovery lists no `sweep` project; on, the sweep is listed whatever `includeTags` and `--grep` select. A team stamped two hours earlier is stale; one stamped 30 minutes earlier, one without a stamp and one without the `e2e ` prefix are not.
- [x] 2.2 Verify repository file formatting, type checks, lint, secret scanning and the unit tests.
- [ ] 2.3 On a shared pre-production environment, with a team left by an earlier run, the sweep removes it and `leftovers.json` stays empty.

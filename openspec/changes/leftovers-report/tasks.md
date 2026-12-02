## 1. Leftovers

- [x] 1.1 Attach a `leftover` for each failed removal and keep it, redacted, in the step filter. Use [test attachments](https://playwright.dev/docs/api/class-testinfo#test-info-attach).
- [x] 1.2 Add the leftovers reporter, writing `leftovers.json` beside the Zephyr files, or beside the run's log for a run from the run page. Use [custom reporters](https://playwright.dev/docs/test-reporters#custom-reporters).
- [x] 1.3 End the Zephyr CSV with the "Cleanup" test. Document the files in the README and the Podman guide.

## 2. Verification

- [x] 2.1 Run a stand-alone spec whose test attaches a `leftover` and fails its removal: `leftovers.json` lists it, the CSV's "Cleanup" test fails with one step naming it, and the terminal names the file. Without a `leftover`, the file is empty and "Cleanup" passes.
- [x] 2.2 Verify repository file formatting, type checks, lint and secret scanning.
- [ ] 2.3 On a shared pre-production environment, a run whose removals all succeed reports an empty `leftovers.json` and a passing "Cleanup".

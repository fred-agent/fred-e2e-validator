## 1. Selection by included tags

- [x] 1.1 Add the required `includeTags` to the `env-config.json` schema, the committed file, the chart's required keys, the local release and the guides, and pass it as the project's `grep`. Use [the project's grep](https://playwright.dev/docs/api/class-testproject#test-project-grep).
- [x] 1.2 Tag one reviewed case with `@functional` and document the tag and its review in the author guide. Use [Playwright tags](https://playwright.dev/docs/test-annotations#tag-tests).

## 2. Verification

- [x] 2.1 Verify the selection with [test discovery](https://playwright.dev/docs/test-cli): with `includeTags: ["@functional"]`, one case is listed; adding `--grep @admin` lists none; a tag without `@` and a missing `includeTags` fail the loading of the configuration. The default profile lists every case.
- [ ] 2.2 Verify repository file formatting, type checks, lint, secret scanning, the unit tests and strict OpenSpec validation.
- [ ] 2.3 Run the `@functional` selection on a shared pre-production environment: the case passes and its team is removed.

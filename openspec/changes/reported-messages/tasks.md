## 1. Messages

- [x] 1.1 Add `REPORTED_MARK` and `reported()`, and show marked errors and assertions' own messages in the failure summary, the account fields hidden. Use [custom expect messages](https://playwright.dev/docs/test-assertions#custom-expect-message).
- [x] 1.2 Mark the errors the support code throws, but those holding the text of a page, a request or another error; keep the mark out of `leftovers.json`.
- [x] 1.3 Document the rule in the author guide and the architecture.

## 2. Verification

- [x] 2.1 A summary of an assertion with its own message gives that message; an unmarked error still gives "The operation failed."; a failing processing case reports the document's status.
- [x] 2.2 Verify repository file formatting, type checks, lint, secret scanning and the unit tests.

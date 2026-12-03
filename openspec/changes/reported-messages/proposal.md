## Why

The reports describe each failure from Playwright's message and drop any
other text, so that no secret leaves a run. The support code's own
explanations are dropped with it: a document that ends in "Error", a template
Fred does not offer, a picture a proxy blocks or an HTTP status of Fred's API
all become "The operation failed." or a bare "Could not find …".

## What changes

- An assertion's own message, and an error the support code marks with
  `reported()`, stand in the reports as they are, with the account fields
  hidden, ahead of any other description.
- The support code marks the errors it throws, but those that copy the text of
  a page, of a request or of another error.
- The author guide and the architecture describe the rule.

Non-goals: showing Playwright's own messages or unmarked errors as they are.

## Capabilities

- `run-reporting` shows the support code's own messages.

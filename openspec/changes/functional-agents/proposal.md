## Why

The team agent cases enabled their template for each temporary team in
Admin › Features, a platform setting the functional suite does not touch, and
one case required the card menu's exact actions, which settings can extend.
No case checked that an agent an admin deletes disappears for an editor.

## What changes

- The team agent cases use the template of `test-data.json` that Fred offers
  every new team; the form fails with a message naming it when Fred does not.
- The card menu case expects "Edit", "Duplicate" and "Delete" among the actions.
- The team agent cases, but the recommended models, carry `@functional`.
- A case: an agent an admin deletes is no longer listed for an editor who used it.

Non-goals: the conversation cases, which follow.

## Capabilities

- `test-files` adapts the agent cases and adds one.

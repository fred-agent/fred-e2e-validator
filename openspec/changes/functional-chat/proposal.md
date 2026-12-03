## Why

No case sends a question to an agent: the functional suite checks how a
conversation looks, not that an agent answers, that a conversation can be
found again and deleted, that an agent answers from its team's documents, or
that a document excluded from search leaves the agent's search.

## What changes

- The chat page sends a question and waits for the end of the answer, reads
  the answer apart from its reasoning, finds a conversation in the
  conversation list, deletes it, and fills the composer from the prompt
  library.
- `e2e-code.txt` holds a code no other document holds.
- Cases, in `tests/agents/chat.spec.ts`: an answer to a question; a
  conversation listed until it is deleted; an agent with "Team documents"
  gives the code; after "Exclude from search", the agent's search of the
  documents finds no source; a prompt chosen in the prompt library fills the
  composer. The cases that ask carry `@model`.

Non-goals: whether the agent may still read an excluded document by browsing
the team's folders, which Fred allows and which the case does not check.

## Capabilities

- `test-files` adds the conversation cases.

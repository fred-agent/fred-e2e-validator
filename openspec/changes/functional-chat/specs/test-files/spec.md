## ADDED Requirements

### Requirement: Conversation cases

The functional suite SHALL check that an agent answers a question, that a
conversation stays in the conversation list until it is deleted, that an agent
with "Team documents" gives a code only a processed document of its team
holds, that once the document is excluded from search the agent's search of
the documents finds no source, and that a prompt chosen in the prompt library
fills the composer.

#### Scenario: A document excluded from search

- **WHEN** a member excludes the only document holding a code from search and asks the agent for the code
- **THEN** the agent's "Searching documents" finds 0 sources

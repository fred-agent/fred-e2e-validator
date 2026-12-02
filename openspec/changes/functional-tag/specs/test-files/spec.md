## ADDED Requirements

### Requirement: Functional tag

A case or parameter row SHALL carry `@functional` only after a review shows
that it uses only the dedicated accounts, creates only fixture-named
resources in a team it creates or a dedicated account's personal space and
registers each for removal, neither reads nor changes a section of the
technical console that holds platform settings, sets no capability on a team,
carries no optional feature tag other than `@model`, asserts only on what it
created, and restores any profile preference it changes.

#### Scenario: A shared pre-production environment

- **WHEN** the run profile's `includeTags` holds `@functional`
- **THEN** the selection holds only reviewed functional cases
- **AND** no selected case depends on a platform setting of the technical console

## ADDED Requirements

### Requirement: The support code's own messages

The failure summary SHALL give, ahead of any other description, the first
line of an assertion's own message and of an error the support code marks for
the reports, with the account fields hidden. An unmarked error and
Playwright's own messages SHALL keep their summary.

#### Scenario: A processed document ends in "Error"

- **WHEN** a case expects "Done" and Fred shows the document with "Error"
- **THEN** the report says that Fred shows the document with the status "Error", not "Done"

#### Scenario: An error that is not marked

- **WHEN** an unmarked error fails a case
- **THEN** the report gives "The operation failed."

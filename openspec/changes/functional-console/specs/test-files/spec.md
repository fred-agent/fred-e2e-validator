## ADDED Requirements

### Requirement: Console cases

The functional suite SHALL open each section of the technical console but
"Analytics" as a platform admin and expect its page, and SHALL expect a member
without a platform role to see no "Technical console" and to be shown
"Unauthorized" at the console's address.

#### Scenario: A member at the console's address

- **WHEN** a member opens `/admin/teams`
- **THEN** Fred shows the page "Unauthorized"

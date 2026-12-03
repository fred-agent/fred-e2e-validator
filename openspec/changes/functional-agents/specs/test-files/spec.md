## ADDED Requirements

### Requirement: Team agents without platform settings

The team agent cases SHALL create agents from the template of
`test-data.json` without enabling it for the team in Admin › Features, and
SHALL fail with a message naming the template when the form of a new agent
does not offer it. The functional suite SHALL check that an agent an admin
deletes is no longer listed for an editor who opened a conversation with it.

#### Scenario: A template not offered to new teams

- **WHEN** the form of a new agent does not offer the template of `test-data.json`
- **THEN** the case fails with a message that names the template

#### Scenario: A deleted agent

- **WHEN** an admin deletes an agent that an editor of the team opened a conversation with
- **THEN** the editor no longer sees the agent among the team's agents

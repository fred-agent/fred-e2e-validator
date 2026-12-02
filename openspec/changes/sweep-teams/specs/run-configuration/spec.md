## ADDED Requirements

### Requirement: Sweep of earlier runs' teams

`env-config.json` SHALL hold `sweepTeams`, a boolean. When it is true, the
project `sweep` SHALL run before the tests whatever they select; when it is
false, no project `sweep` SHALL be declared.

#### Scenario: A profile without the sweep

- **WHEN** `sweepTeams` is false
- **THEN** `npx playwright test --list --reporter=list` lists no test of the project `sweep`

#### Scenario: A narrow selection with the sweep

- **WHEN** `sweepTeams` is true and the run selects `--grep @smoke`
- **THEN** the sweep's test is listed before the selected tests

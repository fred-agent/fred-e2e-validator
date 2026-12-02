## ADDED Requirements

### Requirement: Sweeper fixture

The `sweeper` fixture SHALL find, as the platform administrator, each team the
account can open whose name is `e2e <word> <stamp>` and whose stamp is more
than an hour before now, and its teardown SHALL remove each one as the other
factory fixtures remove what they create. A team with another name, or
stamped within the hour, SHALL be kept.

#### Scenario: A team an earlier run left

- **WHEN** the platform administrator can open `e2e settings <stamp>` stamped two hours earlier
- **THEN** the sweep removes it

#### Scenario: A team of a run in progress

- **WHEN** the platform administrator can open an `e2e` team stamped ten minutes earlier
- **THEN** the sweep keeps it

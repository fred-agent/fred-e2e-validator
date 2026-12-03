## ADDED Requirements

### Requirement: Team deletion and isolation cases

The functional suite SHALL check that a team deleted through Fred's API is no
longer listed on the home page of its admin and of a member who saw it
before, and that a user outside a team who opens the address of its resources
does not see a folder the team holds, once the folder list has loaded.

#### Scenario: A deleted team

- **WHEN** a team that secondUser belongs to is deleted
- **THEN** neither admin nor secondUser sees it among their spaces

#### Scenario: A team's resources at their address

- **WHEN** outsider opens the address of the resources of a team that holds a folder
- **THEN** the folder list loads without that folder

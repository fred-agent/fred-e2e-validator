## ADDED Requirements

### Requirement: Leftovers report

Each failed removal of a factory fixture SHALL be recorded with its title,
its account and its error. At the end of every run, `leftovers.json` SHALL
list each recorded leftover with its test, and SHALL hold an empty list when
every removal succeeded. The Zephyr CSV SHALL end with the test "Every
resource the tests created is removed", which SHALL pass when the list is
empty and otherwise fail with one step per leftover. Both SHALL hide the
account fields as the HTML report does.

#### Scenario: A removal fails

- **WHEN** a test's removal of its team fails
- **THEN** `leftovers.json` lists the removal, its account and its error
- **AND** the CSV's "Cleanup" test fails with a step that names the removal

#### Scenario: Every removal succeeds

- **WHEN** no removal fails during the run
- **THEN** `leftovers.json` holds an empty list and the CSV's "Cleanup" test passes

## MODIFIED Requirements

### Requirement: env-config.json

`env-config.json` SHALL hold `fredBaseUrl`, Fred's address, `workers`,
`browser` (`msedge` by default, or `chromium`, `firefox` or `webkit`), `testTimeout`,
`expectTimeout`, `factoryFixtureTimeout`, `includeTags` and `excludeTags`. Every key SHALL
be required and an unknown key rejected, naming the file and the key.
`fredBaseUrl` SHALL be an http or https origin; a user name, a password, a
path other than `/`, a query or a fragment SHALL be rejected, naming the
file and the key. `factoryFixtureTimeout` SHALL be at least 30 seconds, three
times the margin its removals leave. The committed file SHALL hold `http://localhost:8080` as
`fredBaseUrl`; each working copy sets the address of its own Fred and never
commits it. No variable
SHALL override the file. One function SHALL read Fred's address for the
configuration and the service. When `includeTags` holds tags, only the tests
carrying one of them SHALL be selected, by the project's `grep`, and a
command-line `--grep` SHALL only narrow that selection. The tests carrying a
tag of `excludeTags` SHALL be left out by the project's `grepInvert`.

#### Scenario: An unknown key

- **WHEN** `env-config.json` holds `retries`
- **THEN** loading the configuration fails and names `env-config.json` and `retries`

#### Scenario: An address with a path

- **WHEN** the `fredBaseUrl` of `env-config.json` is `http://localhost:8080/app`
- **THEN** loading the configuration fails and names `env-config.json` and `fredBaseUrl`

#### Scenario: A tag this environment cannot run

- **WHEN** `excludeTags` holds `@model`
- **THEN** `npx playwright test --list --reporter=list` lists no test that carries `@model`

#### Scenario: An environment that runs one tag only

- **WHEN** `includeTags` holds `@functional`
- **THEN** `npx playwright test --list --reporter=list` lists only the tests that carry `@functional`
- **AND** adding `--grep @admin` lists no test that lacks `@functional`

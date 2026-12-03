## Why

The functional suite leaves out the console sections that read platform
settings, and no case checks that a user without a platform role is kept out
of the technical console.

## What changes

- Cases, in `tests/admin/console.spec.ts`: a platform admin opens each section
  of the console and sees its page, without reading a value; a member sees no
  "Technical console" and, at its address, the page "Unauthorized".
- The technical console's page object opens its address and expects the
  refusal.

Non-goals: "Analytics", which shows only with an OpenSearch KPI store, and any
reading or change of a setting.

## Capabilities

- `test-files` adds the console cases.

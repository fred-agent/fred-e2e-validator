## Why

The functional suite checks how members reach a team, but not that a deleted
team disappears for its members, nor that a team's resources stay hidden from
a user who opens their address without belonging to the team. Fred offers no
deletion of a team in its pages: only its API deletes one.

## What changes

- The `teams` fixture deletes a team on demand through the API, and gives the
  address of a section of a team it created.
- Two `@functional` cases: a deleted team is no longer listed for its admin or
  its members; a user outside a team does not see its folder at the address of
  its resources.

Non-goals: the agents of a team at its address, which wait for the team agents
that need no platform setting; a refusal that Fred does not show.

## Capabilities

- `test-files` adds the two cases.

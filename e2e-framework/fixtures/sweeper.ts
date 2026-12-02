// Removes the temporary teams that earlier runs left behind. A test names
// each team `e2e <word> <stamp>`, the stamp starting with the test's UTC
// start time, so a team's name tells its age. The sweeper lists the teams
// the platform administrator can open and records the removal of each one
// whose stamp is older than SWEEP_AGE_MS: a test keeps its teams for minutes,
// so a run in progress elsewhere keeps its own. The fixture's teardown runs
// the removals, and reports what it could not remove as leftovers.
import { PLATFORM_ADMIN } from "../config/accounts.ts";
import type { ListedTeam } from "../fred-api/fred-api.ts";
import type { Removal } from "./test.ts";
import type { TestUsers } from "./users.ts";

/** How old a temporary team must be for the sweeper to remove it. */
export const SWEEP_AGE_MS = 60 * 60 * 1000;

/** `e2e <word> <yyyymmdd>-<hhmmss>-<worker>.<test>`, the name a test gives a team. */
const STAMPED_NAME =
  /^e2e .+ (\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})-\d+\.\d+$/;

/** The UTC time a temporary team's name was stamped with, or undefined for another name. */
export function stampTime(name: string): number | undefined {
  const parts = STAMPED_NAME.exec(name)?.slice(1).map(Number);
  if (parts === undefined) return undefined;
  const [year = 0, month = 1, day = 1, hours = 0, minutes = 0, seconds = 0] =
    parts;
  const time = Date.UTC(year, month - 1, day, hours, minutes, seconds);
  return Number.isNaN(time) ? undefined : time;
}

/** The temporary teams stamped more than SWEEP_AGE_MS before `now`. */
export function staleTeams(
  teams: readonly ListedTeam[],
  now: number,
): ListedTeam[] {
  return teams.filter((team) => {
    const stamped = stampTime(team.name);
    return stamped !== undefined && now - stamped > SWEEP_AGE_MS;
  });
}

export class Sweeper {
  private readonly users: TestUsers;
  private readonly found: ListedTeam[] = [];

  constructor(users: TestUsers) {
    this.users = users;
  }

  /** Records the removal of each stale temporary team the platform administrator can open; returns how many. */
  async findStaleTeams(): Promise<number> {
    const admin = await this.users.user(PLATFORM_ADMIN);
    const teams = await admin.api.listTeams();
    this.found.push(...staleTeams(teams, Date.now()));
    return this.found.length;
  }

  removals(): Removal[] {
    return this.found.map((team) => ({
      title: `Delete the team "${team.name}" left by an earlier run`,
      account: PLATFORM_ADMIN,
      remove: (user) => user.api.deleteTeam(team, team.name),
    }));
  }
}

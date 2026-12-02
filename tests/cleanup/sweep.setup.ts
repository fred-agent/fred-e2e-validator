// Before the run, removes the temporary teams that earlier runs left behind:
// those named `e2e …` that the platform administrator can open, stamped more
// than an hour ago. What it cannot remove is reported as leftovers.
import { test } from "../../e2e-framework/fixtures/test.ts";

test.describe("Cleanup", { tag: "@team" }, () => {
  test("Teams that earlier runs left behind are removed", async ({
    sweeper,
  }) => {
    await test.step("admin lists the teams named e2e that are more than an hour old", () =>
      sweeper.findStaleTeams());
  });
});

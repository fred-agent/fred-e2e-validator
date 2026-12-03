// The technical console: a platform admin opens each of its sections, and a
// user without a platform role neither sees it nor opens it by its address.
// The cases only open the sections, without reading or changing a setting.
// Source: Help Center, "Platform administration"; the refusal comes from the
// page "Unauthorized".
import { test } from "../../e2e-framework/fixtures/test.ts";

test.describe("Technical console", { tag: "@admin" }, () => {
  test.describe("A platform admin opens every section of the console", () => {
    // "Analytics" shows only with an OpenSearch KPI store: see analytics.spec.ts.
    for (const section of [
      "Teams",
      "Platform roles",
      "Activity",
      "Platform prompts",
      "Announcements",
      "User interface",
      "Features",
      "Marketplaces",
      "Platform data",
      "Corpus audit",
      "Self-test",
      "Platform access",
    ] as const) {
      test(
        `A platform admin opens the console section "${section}"`,
        { tag: "@functional" },
        async ({ admin }) => {
          await test.step(`admin opens the console section "${section}" and sees its page`, () =>
            admin.flows.openConsoleSection(section));
        },
      );
    }
  });

  test.describe("A user without a platform role has no console", () => {
    test(
      "A member neither sees the console nor opens it by its address",
      { tag: "@functional" },
      async ({ member }) => {
        await test.step('member loads the home page and sees no "Technical console" in the main navigation', async () => {
          await member.pages.home.openWithSpaces();
          await member.pages.adminConsole.expectNoEntry();
        });
        await test.step('member opens the address of the console and sees "Unauthorized"', () =>
          member.pages.adminConsole.openAddressAndExpectRefused());
      },
    );
  });
});

// Signing in: a user with an account reaches the home page. Source:
// Help Center, "First steps".
import { test } from "../../e2e-framework/fixtures/test.ts";

test.describe("Sign-in", { tag: ["@account", "@smoke"] }, () => {
  test.describe("A signed-in user lands on the home page", () => {
    test(
      "A member signs in and sees the home page",
      { tag: ["@preprod", "@functional"] },
      async ({ visitor }) => {
        await test.step("visitor signs in as member", () =>
          visitor.signIn("member"));
        await test.step("visitor sees the home page signed in as member", () =>
          visitor.pages.home.expectSignedInAs(visitor.account));
        await test.step('visitor sees the greeting "Hello"', () =>
          visitor.pages.home.expectGreeting("Hello"));
      },
    );
  });
});

test.describe("Sign-in pages", { tag: "@account" }, () => {
  test.describe("The identity provider's pages show in the language of the tests' browser", () => {
    test(
      "Every sign-in page is in English",
      { tag: ["@preprod", "@functional"] },
      async ({ visitor, accounts }) => {
        await test.step("visitor loads the home page and is sent to the sign-in pages", async () => {
          await visitor.pages.home.open();
          await visitor.pages.signIn.expectShown();
        });
        const readings =
          await test.step("visitor signs in as member and reads the language and the buttons of each sign-in page", () =>
            visitor.pages.signIn.signInReadingPages(accounts.get("member")));
        await test.step("visitor saw every sign-in page in English", () =>
          visitor.pages.signIn.expectInLanguage(readings, "en"));
      },
    );
  });
});

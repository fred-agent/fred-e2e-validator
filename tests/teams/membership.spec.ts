// Team membership: a team admin decides who belongs to a team and which roles
// members hold. Source: Help Center, "Teams and permissions"; the rule
// on the admin charter comes from the team members page.
import { test, type TemporaryTeam } from "../../e2e-framework/fixtures/test.ts";

test.describe("Team membership", { tag: "@team" }, () => {
  let team: TemporaryTeam;

  test.beforeEach(async ({ teams }) => {
    team = await test.step("admin creates a team", () =>
      teams.create("membership"));
  });

  test.describe("A team admin adds users to the team", () => {
    test(
      "An added user is listed as a member",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ admin, accounts }) => {
        await test.step("admin opens the members of the team and adds secondUser", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            accounts.get("secondUser"),
            team.name,
          );
        });
        await test.step("admin opens the members of the team again and sees secondUser among them", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.expectMember(
            accounts.get("secondUser"),
          );
        });
      },
    );

    test(
      "An added user finds the team on the home page",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ admin, secondUser }) => {
        await test.step("admin opens the members of the team and adds secondUser", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            secondUser.account,
            team.name,
          );
        });
        await test.step("secondUser loads the home page and sees the team among their spaces", async () => {
          await secondUser.pages.home.openWithSpaces();
          await secondUser.pages.home.expectSpace(team.name);
        });
      },
    );
  });

  test.describe("Only members see a team among their spaces", () => {
    test(
      "A user who is not a member does not see the team",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ outsider }) => {
        await test.step("outsider loads the home page and does not see the team among their spaces", () =>
          outsider.pages.home.openAndExpectNoSpace(team.name));
      },
    );
  });

  test.describe("A team admin gives members roles", () => {
    test(
      "A member given the Editor role keeps it",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ admin, accounts }) => {
        await test.step("admin opens the members of the team and adds secondUser", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            accounts.get("secondUser"),
            team.name,
          );
        });
        await test.step('admin gives secondUser the role "Editor"', () =>
          admin.pages.teamMembers.grant(accounts.get("secondUser"), "Editor"));
        await test.step('admin opens the members of the team again and sees that secondUser holds "Editor"', async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.expectRole(
            accounts.get("secondUser"),
            "Editor",
          );
        });
      },
    );
  });

  test.describe("A team admin removes members", () => {
    test(
      "A removed member no longer sees the team",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ admin, secondUser }) => {
        await test.step("admin opens the members of the team and adds secondUser", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            secondUser.account,
            team.name,
          );
        });
        await test.step("admin removes secondUser from the team on its members page", () =>
          admin.pages.teamMembers.removeMember(secondUser.account));
        await test.step("secondUser loads the home page and does not see the team among their spaces", () =>
          secondUser.pages.home.openAndExpectNoSpace(team.name));
      },
    );
  });

  test.describe("A team keeps at least one admin", () => {
    test(
      "The only admin cannot give up the Admin role",
      { tag: ["@preprod", "@functional"] },
      async ({ admin }) => {
        await test.step("admin opens the members of the team", () =>
          admin.flows.openTeamMembers(team));
        await test.step('admin turns off their own role "Admin" and is told that a team must keep an admin', () =>
          admin.pages.teamMembers.turnOffOnlyAdminAndExpectRefused(
            admin.account,
          ));
        await test.step('admin opens the members of the team again and sees that admin holds "Admin"', async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.expectRole(admin.account, "Admin");
        });
      },
    );

    test(
      "The only admin cannot be removed",
      { tag: ["@preprod", "@functional"] },
      async ({ admin }) => {
        await test.step("admin opens the members of the team", () =>
          admin.flows.openTeamMembers(team));
        await test.step("admin removes admin from the team and is told that a team must keep an admin", () =>
          admin.pages.teamMembers.removeOnlyAdminAndExpectRefused(
            admin.account,
          ));
        await test.step("admin opens the members of the team again and sees admin among them", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.expectMember(admin.account);
        });
      },
    );

    test(
      "The only admin cannot leave the team",
      { tag: ["@preprod", "@functional"] },
      async ({ admin }) => {
        await test.step("admin opens the members of the team", () =>
          admin.flows.openTeamMembers(team));
        await test.step('admin opens "More actions" of the members, sees "Leave team" disabled for the only admin and closes the menu', () =>
          admin.pages.teamMembers.expectOnlyAdminCannotLeave());
      },
    );
  });

  test.describe("A member can leave a team", () => {
    test(
      "A member who leaves no longer sees the team",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ admin, secondUser }) => {
        await test.step("admin opens the members of the team and adds secondUser", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            secondUser.account,
            team.name,
          );
        });
        await test.step('secondUser opens the members of the team and leaves it with "Leave team"', async () => {
          await secondUser.flows.openTeamMembers(team);
          await secondUser.pages.teamMembers.leaveTeam();
        });
        await test.step("secondUser loads the home page and does not see the team among their spaces", () =>
          secondUser.pages.home.openAndExpectNoSpace(team.name));
      },
    );
  });

  test.describe("A role decides what a member can do", () => {
    test(
      "An admin without the Editor role cannot add content",
      { tag: ["@preprod", "@functional"] },
      async ({ admin }) => {
        await test.step("admin opens the resources of the team as a member", () =>
          admin.flows.openResourcesAsMember(team));
        await test.step('admin reloads the resources and does not see "New folder"', () =>
          admin.pages.resources.reloadAndExpectButtonAbsent("New folder"));
      },
    );

    test(
      "An editor without the Admin role cannot manage members",
      { tag: ["@preprod", "@multi-user", "@functional"] },
      async ({ admin, secondUser }) => {
        await test.step('admin opens the members of the team, adds secondUser and gives secondUser the role "Editor"', async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            secondUser.account,
            team.name,
          );
          await admin.pages.teamMembers.grant(secondUser.account, "Editor");
        });
        await test.step("secondUser opens the members of the team", () =>
          secondUser.flows.openTeamMembers(team));
        await test.step('secondUser sees the roles they cannot change and does not see "Add members"', () =>
          secondUser.pages.teamMembers.expectCannotManageMembers(
            secondUser.account,
          ));
      },
    );
  });

  test.describe("A deleted team disappears for everyone", () => {
    test(
      "A deleted team is no longer listed for its admin or its members",
      { tag: ["@multi-user", "@functional"] },
      async ({ admin, secondUser, teams }) => {
        await test.step("admin opens the members of the team and adds secondUser", async () => {
          await admin.flows.openTeamMembers(team);
          await admin.pages.teamMembers.addMember(
            secondUser.account,
            team.name,
          );
        });
        await test.step("secondUser loads the home page and sees the team among their spaces", async () => {
          await secondUser.pages.home.openWithSpaces();
          await secondUser.pages.home.expectSpace(team.name);
        });
        await test.step("admin deletes the team", () => teams.remove(team));
        await test.step("admin loads the home page and does not see the team among their spaces", () =>
          admin.pages.home.openAndExpectNoSpace(team.name));
        await test.step("secondUser loads the home page and does not see the team among their spaces", () =>
          secondUser.pages.home.openAndExpectNoSpace(team.name));
      },
    );
  });

  test.describe("A team's resources stay hidden from users outside it", () => {
    test(
      "A user outside the team does not see its folders at its address",
      { tag: ["@multi-user", "@functional"] },
      async ({ teams, folders, admin, outsider }) => {
        const shared =
          await test.step("admin creates a team in which admin also holds the Editor role", () =>
            teams.create("hidden", { roles: { admin: ["Editor"] } }));
        const folder =
          await test.step("admin creates a folder in the team's resources", () =>
            folders.create(admin, shared, "hidden"));
        await test.step("outsider opens the address of the team's resources", () =>
          outsider.pages.resources.openAddress(
            teams.address(shared, "resources"),
          ));
        await test.step("outsider does not see the team's folder", () =>
          outsider.pages.resources.expectFolderNotListed(folder.name));
      },
    );
  });

  test.describe("A new admin accepts the admin charter", () => {
    test.fixme("An admin is shown as pending until they accept", () => {
      // Planned: needs an account that has never accepted the team administrator charter.
      // admin opens the members of the team and adds secondUser
      // admin gives secondUser the role "Admin"
      // admin sees secondUser marked "Admin (pending)" among the members
    });
  });
});

// Conversations: a member asks an agent of a team questions, finds the
// conversation again in the conversation list, deletes it, and starts a
// question from the prompt library. Asking needs a chat model: those cases
// carry `@model`. Source: Help Center, "Agents"; the conversation list and
// its deletion come from the side panel of a conversation.
import {
  ANSWER_TIMEOUT,
  DOCUMENT_CODE,
  PROCESSING_TIMEOUT,
  test,
  type Agent,
  type Folder,
  type TemporaryTeam,
} from "../../e2e-framework/fixtures/test.ts";

test.describe("Conversations", { tag: ["@agent", "@chat", "@team"] }, () => {
  let team: TemporaryTeam;
  let agent: Agent;

  test.beforeEach(async ({ teams, agents, admin }) => {
    team =
      await test.step("admin creates a team in which admin can create agents", () =>
        teams.create("chat", { roles: { admin: ["Editor"] } }));
    agent = await test.step("admin creates an agent in the team", () =>
      agents.create(admin, team, "chat"));
  });

  test.describe("An agent answers a question", { tag: "@model" }, () => {
    test(
      "A question gets an answer",
      { tag: "@functional" },
      async ({ admin }) => {
        test.setTimeout(ANSWER_TIMEOUT + 180_000);
        await test.step("admin opens a conversation with the agent", () =>
          admin.flows.openConversation(team, agent.name));
        await test.step("admin asks how many days a week has and waits for the answer", () =>
          admin.pages.chat.ask(
            "How many days does a week have? Answer in one short sentence.",
          ));
        await test.step("admin sees an answer", () =>
          admin.pages.chat.expectAnswered());
      },
    );

    test(
      "A conversation stays in the conversation list until it is deleted",
      { tag: "@functional" },
      async ({ admin }) => {
        test.setTimeout(ANSWER_TIMEOUT + 180_000);
        await test.step("admin opens a conversation with the agent", () =>
          admin.flows.openConversation(team, agent.name));
        await test.step("admin asks a question and waits for the answer", () =>
          admin.pages.chat.ask("Say hello in one word."));
        const session = admin.pages.chat.session();
        await test.step("admin loads the page again and sees the conversation in the conversation list", () =>
          admin.pages.chat.reloadAndExpectListed(session));
        await test.step("admin deletes the conversation from the conversation list", () =>
          admin.pages.chat.delete(session));
        await test.step("admin loads the page again and does not see the conversation in the conversation list", () =>
          admin.pages.chat.reloadAndExpectNotListed(session));
      },
    );
  });

  test.describe(
    "An agent answers from the documents of its team",
    { tag: ["@model", "@document"] },
    () => {
      const question =
        "What is the vault code of the E2E test library? Search the team documents and give the code.";
      let documentFolder: Folder;

      test.beforeEach(async ({ admin, folders }) => {
        test.setTimeout(PROCESSING_TIMEOUT + 2 * ANSWER_TIMEOUT + 180_000);
        documentFolder =
          await test.step("admin creates a folder in the team", () =>
            folders.create(admin, team, "chat"));
        await test.step('admin uploads "e2e-code.txt" into the folder with processing and sees it with the status "Done"', async () => {
          await admin.flows.openFolder(documentFolder);
          await admin.pages.resources.uploadAndProcess("e2e-code.txt");
        });
        await test.step('admin opens the agents of the team and turns on "Team documents" for the agent', async () => {
          await admin.flows.openAgents(team);
          await admin.pages.agents.turnOn(agent.name, "Team documents");
        });
      });

      test(
        "An agent with the team's documents gives a code only a document holds",
        { tag: "@functional" },
        async ({ admin }) => {
          await test.step("admin opens a conversation with the agent", () =>
            admin.flows.openConversation(team, agent.name));
          await test.step("admin asks for the vault code and waits for the answer", () =>
            admin.pages.chat.ask(question));
          await test.step(`admin sees "${DOCUMENT_CODE}" in the answer`, () =>
            admin.pages.chat.expectAnswerContains(DOCUMENT_CODE));
        },
      );

      test(
        "An agent's search no longer finds a document excluded from search",
        { tag: "@functional" },
        async ({ admin }) => {
          await test.step('admin opens the folder and excludes "e2e-code.txt" from search', async () => {
            await admin.flows.openFolder(documentFolder);
            await admin.pages.resources.excludeFromSearch("e2e-code.txt");
          });
          await test.step("admin opens a conversation with the agent", () =>
            admin.flows.openConversation(team, agent.name));
          await test.step("admin asks for the vault code and waits for the answer", () =>
            admin.pages.chat.ask(question));
          await test.step("admin sees that the agent searched the documents and found no source", () =>
            admin.pages.chat.expectDocumentSearchFoundNothing());
        },
      );
    },
  );

  test.describe(
    "The prompt library starts a question",
    { tag: "@prompt" },
    () => {
      test(
        "A prompt chosen in the prompt library fills the composer",
        { tag: "@functional" },
        async ({ admin, prompts }) => {
          const prompt =
            await test.step("admin creates a prompt in the team", () =>
              prompts.create(admin, team, "library"));
          await test.step("admin opens a conversation with the agent", () =>
            admin.flows.openConversation(team, agent.name));
          await test.step('admin opens "Prompt library", chooses the prompt and sees its text in the composer', () =>
            admin.pages.chat.insertFromLibrary(prompt.name, prompt.text));
        },
      );
    },
  );
});

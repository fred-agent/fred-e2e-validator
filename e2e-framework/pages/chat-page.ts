import { expect, type Locator, type Page } from "@playwright/test";
import { startingWith } from "../components/text-patterns.ts";
import { step } from "./step.ts";
import { reported } from "../reporting/run-log.ts";

/** The side panels of a conversation, by the label of the toggle that opens each. */
export type ChatPanel = "Prompt library" | "Full reasoning" | "Debug";

/** The entries of the chat actions a test looks for, by how their label starts. */
export type ChatAction = "Prompt library";

/** Each side panel's own name, by the label of its toggle. */
const PANEL_NAMES: Readonly<Record<ChatPanel, string>> = {
  "Prompt library": "Select a prompt to insert",
  "Full reasoning": "Full reasoning",
  Debug: "Debug",
};

/** The address of a conversation with a team's agent, before or after its first message. */
const CONVERSATION_ADDRESS =
  /\/team\/[^/]+\/managed-chat\/[^/?]+(\?session=[^&]+)?$/;

/** How long an agent may take to answer a question, its reasoning included. */
export const ANSWER_TIMEOUT = 180_000;

/**
 * A conversation with an agent. The page object looks at what the
 * conversation offers and opens its menu and panels, which it closes
 * unchanged. `ask` sends a question, which needs a chat model; the cases
 * that call it carry `@model`.
 */
export class ChatPage {
  static readonly displayName = "Chat page";
  private readonly page: Page;
  private readonly conversation: Locator;
  private readonly chatActions: Locator;
  // The menu "Open chat actions" opens: a dialog named after it.
  private readonly chatActionsMenu: Locator;
  // The toggles on the conversation's side rail, and the panels they open.
  private readonly panelToggles: Readonly<Record<ChatPanel, Locator>>;
  private readonly panels: Readonly<Record<ChatPanel, Locator>>;
  // A text editor, not an input, with the command menu's combobox role: its
  // text is its content.
  private readonly composer: Locator;
  private readonly send: Locator;
  // The conversation's messages. An answer ends with "Copy response" once the
  // agent has finished it; a question carries "Copy message".
  private readonly messages: Locator;
  private readonly answersEnded: Locator;
  private readonly questions: Locator;
  private readonly deleteDialog: Locator;

  constructor(page: Page) {
    this.page = page;
    const main = page.getByRole("main");
    this.conversation = main.getByRole("region", {
      name: "Conversation",
      exact: true,
    });
    this.composer = main.getByRole("combobox", {
      name: "Ask your question, or type / for a command",
      exact: true,
    });
    this.send = main.getByRole("button", { name: "Send message", exact: true });
    this.messages = this.conversation.getByRole("log", {
      name: "Conversation",
      exact: true,
    });
    this.answersEnded = this.messages.getByRole("button", {
      name: "Copy response",
      exact: true,
    });
    this.questions = this.messages.getByRole("button", {
      name: "Copy message",
      exact: true,
    });
    this.deleteDialog = page.getByRole("alertdialog", {
      name: "Delete this conversation?",
      exact: true,
    });
    this.chatActions = main.getByRole("button", {
      name: "Open chat actions",
      exact: true,
    });
    this.chatActionsMenu = page.getByRole("dialog", {
      name: "Chat actions",
      exact: true,
    });
    const toggle = (label: ChatPanel) =>
      main.getByRole("button", { name: label, exact: true });
    const panel = (label: ChatPanel) =>
      page.getByRole("complementary", {
        name: PANEL_NAMES[label],
        exact: true,
      });
    this.panelToggles = {
      "Prompt library": toggle("Prompt library"),
      "Full reasoning": toggle("Full reasoning"),
      Debug: toggle("Debug"),
    };
    this.panels = {
      "Prompt library": panel("Prompt library"),
      "Full reasoning": panel("Full reasoning"),
      Debug: panel("Debug"),
    };
  }

  /** Expects a conversation with an agent. */
  @step
  async expectShown(): Promise<void> {
    await expect(this.page).toHaveURL(CONVERSATION_ADDRESS);
    await expect(this.conversation).toBeVisible();
  }

  /**
   * Opens the chat actions, expects an entry, matched by how its name
   * starts, as an entry may go on with its current value, and closes the
   * menu without choosing.
   */
  @step
  async expectChatAction(label: ChatAction): Promise<void> {
    await this.chatActions.click();
    await expect(
      this.chatActionsMenu.getByRole("menuitem", {
        name: startingWith(label),
      }),
    ).toBeVisible();
    await this.page.keyboard.press("Escape");
    await expect(this.chatActionsMenu).toBeHidden();
  }

  /** Opens a side panel from its toggle, expects it and closes it. */
  @step
  async expectPanel(label: ChatPanel): Promise<void> {
    const panel = this.panels[label];
    await this.panelToggles[label].click();
    await expect(panel).toBeVisible();
    await this.closePanel(panel);
  }

  /**
   * Opens "Prompt library", expects a prompt among those it lists, by the
   * exact text of its name, as a row also holds the prompt's description,
   * and closes the panel without choosing a prompt.
   */
  @step
  async expectPromptInLibrary(name: string): Promise<void> {
    const panel = this.panels["Prompt library"];
    await this.panelToggles["Prompt library"].click();
    await expect(panel.getByText(name, { exact: true })).toBeVisible();
    await this.closePanel(panel);
  }

  /** Expects the composer to hold no text. */
  @step
  async expectComposerEmpty(): Promise<void> {
    await expect(this.composer).toHaveText("");
  }

  /**
   * Types a question in the composer, sends it and waits until the agent
   * has finished its answer.
   */
  @step
  async ask(question: string): Promise<void> {
    const answered = await this.answersEnded.count();
    await this.composer.fill(question);
    await this.send.click();
    await expect(
      this.answersEnded,
      `The agent did not finish answering within ${ANSWER_TIMEOUT / 1000} s`,
    ).toHaveCount(answered + 1, { timeout: ANSWER_TIMEOUT });
  }

  /** Expects the conversation's first answer to hold text. */
  @step
  async expectAnswered(): Promise<void> {
    await expect(this.firstAnswer().first()).toHaveText(/\S/);
  }

  /** Expects the conversation's first answer to hold a text, its reasoning aside. */
  @step
  async expectAnswerContains(text: string): Promise<void> {
    await expect(
      this.firstAnswer().filter({ hasText: text }).first(),
    ).toBeVisible();
  }

  /**
   * Expects the tools of the first answer to have searched the documents
   * and found no source each time: "Searching documents" with "0 sources",
   * and no search with a source.
   */
  @step
  async expectDocumentSearchFoundNothing(): Promise<void> {
    const answer = this.firstAnswerBlock();
    await expect(
      answer.getByText("Searching documents", { exact: true }).first(),
      'The agent did not search the documents: its answer shows no "Searching documents"',
    ).toBeVisible();
    await expect(
      answer.getByText("0 sources", { exact: true }).first(),
    ).toBeVisible();
    await expect(answer.getByText(/^[1-9]\d* sources?$/)).toHaveCount(0);
  }

  /** The conversation's session, from the address its first message gives it. */
  session(): string {
    const session = new URL(this.page.url()).searchParams.get("session");
    if (!session)
      throw new Error(
        reported("The conversation has no session: send a question first."),
      );
    return session;
  }

  /** Loads the page again and expects the conversation list to hold the conversation. */
  @step
  async reloadAndExpectListed(session: string): Promise<void> {
    await this.page.reload();
    await expect(this.listed(session)).toBeVisible();
  }

  /**
   * Deletes a conversation from the conversation list: its "Delete", shown
   * on hover, then
   * "Delete" in the confirmation, after which the list no longer holds it.
   */
  @step
  async delete(session: string): Promise<void> {
    const entry = this.listed(session);
    const remove = entry
      .locator("..")
      .getByRole("button", { name: "Delete", exact: true });
    // "Delete" shows while the pointer is over the entry, which the list can
    // draw again as it loads: hover until it shows.
    await expect(async () => {
      await entry.hover();
      await expect(remove).toBeVisible({ timeout: 2_000 });
    }).toPass();
    await remove.click();
    await this.deleteDialog
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await expect(this.deleteDialog).toBeHidden();
    await expect(this.listed(session)).toHaveCount(0);
  }

  /**
   * Loads the page again and expects the conversation list, once it shows a
   * conversation or its empty text, not to hold the conversation. The
   * address of a deleted conversation no longer opens it.
   */
  @step
  async reloadAndExpectNotListed(session: string): Promise<void> {
    await this.page.reload();
    const anyConversation = this.page
      .getByRole("link")
      .and(this.page.locator('[href*="session="]'));
    const noConversation = this.page.getByText(/^No conversations yet\./);
    await expect(anyConversation.or(noConversation).first()).toBeVisible();
    await expect(this.listed(session)).toHaveCount(0);
  }

  /** Opens "Prompt library", chooses a prompt by its name and expects its text in the composer. */
  @step
  async insertFromLibrary(name: string, text: string): Promise<void> {
    const panel = this.panels["Prompt library"];
    await this.panelToggles["Prompt library"].click();
    await panel.getByText(name, { exact: true }).click();
    await expect(this.composer).toContainText(text);
  }

  /**
   * The conversation's first answer: the outermost block that holds "Copy
   * response" and no "Copy message". `has` and `hasNot` look inside each
   * block, so they take locators of their own.
   */
  private firstAnswerBlock(): Locator {
    const button = (name: string) =>
      this.page.getByRole("button", { name, exact: true });
    return this.messages
      .locator("div")
      .filter({ has: button("Copy response") })
      .filter({ hasNot: button("Copy message") })
      .first();
  }

  /** The paragraphs of the first answer. The reasoning is a button, whose text is no paragraph. */
  private firstAnswer(): Locator {
    return this.firstAnswerBlock().getByRole("paragraph");
  }

  /** A conversation's entry in the conversation list, a link to its session. */
  private listed(session: string): Locator {
    return this.page
      .getByRole("link")
      .and(this.page.locator(`[href*="session=${session}"]`));
  }

  private async closePanel(panel: Locator): Promise<void> {
    await panel
      .getByRole("button", { name: "Close panel", exact: true })
      .click();
    await expect(panel).toBeHidden();
  }
}

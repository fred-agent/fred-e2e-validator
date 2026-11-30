import { expect, type Locator, type Page } from "@playwright/test";
import {
  firstElement,
  lastElement,
  SignInActions,
  stepElement,
} from "../components/sign-in-actions.ts";
import type { Account } from "../config/accounts.ts";
import { fredBaseUrl } from "../config/settings.ts";
import {
  isOptional,
  readSignInSteps,
  type SignInStep,
  type SignInSteps,
} from "../config/sign-in-steps.ts";
import { SIGN_IN_FAILED, SIGN_IN_NOT_SHOWN } from "../reporting/run-log.ts";
import { step } from "./step.ts";
import { FRED_START_TIMEOUT } from "./waits.ts";

/** The environment's sign-in pages, as `sign-in.json` describes them. */
export class SignInPage {
  static readonly displayName = "Sign-in page";
  private readonly page: Page;
  private readonly steps: SignInSteps;
  private readonly actions: SignInActions;
  private readonly first: Locator;
  private readonly last: Locator;

  constructor(page: Page) {
    const steps = readSignInSteps();
    this.page = page;
    this.steps = steps;
    this.actions = new SignInActions(page);
    this.first = firstElement(page, steps);
    this.last = lastElement(page, steps);
  }

  /** The initial redirect to the sign-in pages can take longer during startup. */
  @step
  async expectShown(): Promise<void> {
    await expect(this.first, SIGN_IN_NOT_SHOWN).toBeVisible({
      timeout: FRED_START_TIMEOUT,
    });
  }

  @step
  async signIn(account: Account): Promise<void> {
    const { actions } = this;
    for (const [index, signInStep] of this.steps.entries()) {
      if (isOptional(signInStep) && !(await this.shows(signInStep, index)))
        continue;
      if ("click" in signInStep) await actions.click(signInStep.click);
      else await actions.fill(signInStep.fill, signInStep.with, account);
    }
    await expect(this.last, SIGN_IN_FAILED).toBeHidden();
  }

  /**
   * Signs in as `signIn` does and reads each page before its step acts on it:
   * the page's language and the texts of its buttons. A step whose button or
   * field does not show fails with what the page shows instead.
   */
  @step
  async signInReadingPages(
    account: Account,
  ): Promise<readonly SignInPageReading[]> {
    const readings: SignInPageReading[] = [];
    for (const [index, signInStep] of this.steps.entries()) {
      const element = stepElement(this.page, signInStep);
      if (isOptional(signInStep) && !(await this.shows(signInStep, index)))
        continue;
      const title = stepTitle(signInStep);
      try {
        await expect(element).toBeVisible();
      } catch (error) {
        const shown = await this.read(title);
        throw new Error(
          `The sign-in page does not show the step ${title}. Pages read:\n${[...readings, shown].map(describeReading).join("\n")}`,
          { cause: error },
        );
      }
      readings.push(await this.read(title));
      if ("click" in signInStep) await this.actions.click(signInStep.click);
      else await this.actions.fill(signInStep.fill, signInStep.with, account);
    }
    await expect(this.last, SIGN_IN_FAILED).toBeHidden();
    return readings;
  }

  /** Expects every page read to be in a language, such as "en" for en-US. */
  expectInLanguage(
    readings: readonly SignInPageReading[],
    language: string,
  ): void {
    const others = readings.filter(
      (reading) => !reading.language.toLowerCase().startsWith(language),
    );
    expect(
      others.map(describeReading),
      `Sign-in pages not in "${language}". Pages read:\n${readings.map(describeReading).join("\n")}`,
    ).toEqual([]);
  }

  /**
   * Whether an optional step shows. A leading one shows at once, as its page
   * is open. The last one shows once its page loads, unless the provider
   * skips that page and the browser returns to Fred first.
   */
  private async shows(signInStep: SignInStep, index: number): Promise<boolean> {
    const element = stepElement(this.page, signInStep);
    if (index < this.steps.length - 1) return await element.isVisible();
    const fred = fredBaseUrl();
    const shown = element.waitFor({ state: "visible" }).then(
      () => true,
      () => false,
    );
    const back = this.page
      .waitForURL((url) => url.origin === fred)
      .then(
        () => false,
        () => false,
      );
    return await Promise.race([shown, back]);
  }

  /** The language of the page and the texts of its visible buttons. */
  private async read(title: string): Promise<SignInPageReading> {
    const language =
      (await this.page.locator("html").getAttribute("lang")) ?? "";
    const buttons: string[] = [];
    for (const button of await this.page
      .getByRole("button")
      .filter({ visible: true })
      .all()) {
      const text = (
        (await button.getAttribute("value")) ?? (await button.innerText())
      ).trim();
      if (text !== "") buttons.push(text);
    }
    return { step: title, language, buttons };
  }
}

/** What a sign-in page showed before a step acted on it. */
export type SignInPageReading = Readonly<{
  step: string;
  language: string;
  buttons: readonly string[];
}>;

function stepTitle(signInStep: SignInStep): string {
  return "click" in signInStep
    ? `click("${signInStep.click}")`
    : `fill("${signInStep.fill}")`;
}

function describeReading(reading: SignInPageReading): string {
  const buttons = reading.buttons.map((text) => `"${text}"`).join(", ");
  return `- ${reading.step}: language "${reading.language || "unknown"}", buttons ${buttons || "none"}`;
}

// What the run's removals left behind, from the `leftover` attachments the
// factory fixtures add when a removal fails: a JSON file written at the end
// of every run, empty when everything was removed, and a line on the
// terminal that names the file when it is not empty.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import type {
  FullConfig,
  Reporter,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";
import { LEFTOVER, type Leftover } from "./run-log.ts";

export type LeftoversOptions = Readonly<{ outputFile: string }>;

/** A leftover with the test whose fixtures created it. */
export type RunLeftover = Leftover &
  Readonly<{
    /** The test file, relative to the test directory. */
    file: string;
    /** The test's title path from its top-level group. */
    test: string;
  }>;

function isLeftover(value: unknown): value is Leftover {
  if (typeof value !== "object" || value === null) return false;
  const fields = value as Record<string, unknown>;
  return ["removal", "account", "error"].every(
    (key) => typeof fields[key] === "string",
  );
}

/** The leftovers a test's result records, in the order its removals ran. */
export function leftoversOf(result: TestResult): Leftover[] {
  return result.attachments.flatMap((item) => {
    if (item.name !== LEFTOVER || !item.body) return [];
    try {
      const value: unknown = JSON.parse(item.body.toString("utf8"));
      return isLeftover(value) ? [value] : [];
    } catch {
      return [];
    }
  });
}

/** One line per leftover, for a report's comment. */
export function describeLeftovers(leftovers: readonly Leftover[]): string {
  return leftovers
    .map((item) => `${item.removal} (${item.account}): ${item.error}`)
    .join("\n");
}

export default class Leftovers implements Reporter {
  private readonly outputFile: string;
  /** The last result of each test, by id: a retry replaces the earlier one. */
  private readonly results = new Map<
    string,
    Readonly<{ test: TestCase; result: TestResult }>
  >();
  private testDir = "";

  constructor(options: LeftoversOptions) {
    this.outputFile = options.outputFile;
  }

  printsToStdio(): boolean {
    return false;
  }

  onBegin(config: FullConfig): void {
    this.testDir = config.projects[0]?.testDir ?? config.rootDir;
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.results.set(test.id, { test, result });
  }

  onEnd(): void {
    const leftovers: RunLeftover[] = [...this.results.values()].flatMap(
      ({ test, result }) =>
        leftoversOf(result).map((item) => ({
          file: relative(this.testDir, test.location.file),
          // titlePath: the root, the project, the file, the describes, the test.
          test: test.titlePath().slice(3).join(" › "),
          ...item,
        })),
    );
    mkdirSync(dirname(this.outputFile), { recursive: true });
    writeFileSync(
      this.outputFile,
      `${JSON.stringify({ leftovers }, null, 2)}\n`,
      "utf8",
    );
    if (leftovers.length > 0)
      process.stdout.write(
        `\n${leftovers.length} ${leftovers.length === 1 ? "thing" : "things"} the tests created could not be removed; see ${this.outputFile}\n`,
      );
  }
}

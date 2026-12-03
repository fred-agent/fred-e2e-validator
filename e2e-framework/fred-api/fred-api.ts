// The creation response supplies the team ID used for teardown.
// Before deletion, the adapter checks that the home page's bootstrap response
// lists that ID and reuses the bearer token from the bootstrap request.
import type { Page, Response } from "@playwright/test";
import { step } from "../pages/step.ts";
import { FRED_START_TIMEOUT } from "../pages/waits.ts";
import { reported } from "../reporting/run-log.ts";

/** The bootstrap's path under the control plane's address. */
const BOOTSTRAP_PATH = "/frontend/bootstrap";

/** How messages name the bootstrap, by the request that fetches it. */
const BOOTSTRAP = "Fred's bootstrap (GET /control-plane/v1/frontend/bootstrap)";

/** Step titles omit the contents of this object. */
export type TeamId = Readonly<{ id: string }>;

/** A document Fred holds: its UID and the knowledge service's address. */
export type DocumentId = Readonly<{ uid: string; base: string }>;

/** The path, under the knowledge service's address, of a folder's document list. */
const BROWSE_PATH = "/documents/metadata/browse";

/** The UID a folder's document list gives a document, by its name, or undefined. */
function documentUid(body: unknown, name: string): string | undefined {
  const documents = fieldsOf(body)?.documents;
  if (!Array.isArray(documents)) return undefined;
  for (const document of documents) {
    const identity = fieldsOf(fieldsOf(document)?.identity);
    if (
      identity?.document_name === name &&
      typeof identity.document_uid === "string" &&
      identity.document_uid.trim()
    )
      return identity.document_uid;
  }
  return undefined;
}

/** A team the signed-in user can open, by its ID and name. */
export type ListedTeam = TeamId & Readonly<{ name: string }>;

/** A JSON object's fields, or undefined for any other value. */
function fieldsOf(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

/** The signed-in user's teams in a bootstrap, its `available_teams`. */
function userTeams(
  bootstrap: unknown,
): (Record<string, unknown> | undefined)[] {
  const teams = fieldsOf(bootstrap)?.available_teams;
  if (!Array.isArray(teams))
    throw new Error(reported(`${BOOTSTRAP} holds no list "available_teams".`));
  return teams.map((team: unknown) => fieldsOf(team));
}

function isBootstrap(response: Response): boolean {
  return new URL(response.url()).pathname.endsWith(
    `/control-plane/v1${BOOTSTRAP_PATH}`,
  );
}

/** The bearer token of the bootstrap request and the control plane's address. */
async function controlPlane(
  response: Response,
): Promise<Readonly<{ authorization: string; base: string }>> {
  const authorization = await response
    .request()
    .headerValue("authorization")
    .catch(() => null);
  if (!authorization?.startsWith("Bearer "))
    throw new Error(reported(`${BOOTSTRAP} was sent without a bearer token.`));
  const url = new URL(response.url());
  return {
    authorization,
    base: url.origin + url.pathname.slice(0, -BOOTSTRAP_PATH.length),
  };
}

export class FredApi {
  /** The name the run log shows for this object's calls. */
  static readonly displayName = "Fred API";
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Records the ID from the form's creation response before its UI checks can fail. */
  @step
  async recordTeamCreation(
    name: string,
    create: () => Promise<void>,
    record: (team: TeamId) => void,
  ): Promise<void> {
    const controller = new AbortController();
    const capture = this.page
      .waitForResponse(
        (response) =>
          response.request().method() === "POST" &&
          new URL(response.url()).pathname.endsWith(
            "/control-plane/v1/teams",
          ) &&
          fieldsOf(response.request().postDataJSON())?.name === name,
        { signal: controller.signal, timeout: 0 },
      )
      .then(async (response) => {
        if (response.status() !== 201) return false;
        const team = fieldsOf(await response.json());
        if (
          team?.name !== name ||
          typeof team.id !== "string" ||
          !team.id.trim()
        )
          return false;
        record(Object.freeze({ id: team.id }));
        return true;
      })
      .catch(() => false);
    let recorded: boolean;
    try {
      await create();
    } finally {
      // Stop listening when the form finishes and let any received body finish reading.
      controller.abort();
      recorded = await capture;
    }
    if (!recorded)
      throw new Error(
        reported("The creation response did not confirm the new team's ID."),
      );
  }

  /** The teams the signed-in account can open, from the home page's bootstrap. */
  @step
  async listTeams(): Promise<readonly ListedTeam[]> {
    const { bootstrap } = await this.loadBootstrap();
    return userTeams(bootstrap).flatMap((team) =>
      typeof team?.id === "string" &&
      team.id.trim() &&
      typeof team.name === "string"
        ? [Object.freeze({ id: team.id, name: team.name })]
        : [],
    );
  }

  /**
   * Records the UID of a document from the document list of its folder,
   * which `open` loads, such as by opening the folder.
   */
  @step
  async recordDocument(
    name: string,
    open: () => Promise<void>,
  ): Promise<DocumentId> {
    const listed = this.page
      .waitForResponse(
        async (response) =>
          response.request().method() === "POST" &&
          new URL(response.url()).pathname.endsWith(BROWSE_PATH) &&
          response.ok() &&
          documentUid(await response.json().catch(() => null), name) !==
            undefined,
        { timeout: FRED_START_TIMEOUT },
      )
      .catch(() => undefined);
    await open();
    const response = await listed;
    const uid =
      response && documentUid(await response.json().catch(() => null), name);
    if (!response || !uid)
      throw new Error(
        reported(
          `The folder's document list did not give the UID of the document "${name}".`,
        ),
      );
    const url = new URL(response.url());
    return Object.freeze({
      uid,
      base: url.origin + url.pathname.slice(0, -BROWSE_PATH.length),
    });
  }

  /** Expects the signed-in account to read the document's metadata. */
  @step
  async expectDocumentReadable(
    document: DocumentId,
    name: string,
  ): Promise<void> {
    const status = await this.readDocumentStatus(document, name);
    if (status !== 200)
      throw new Error(
        reported(
          `The signed-in account cannot read the document "${name}" (HTTP ${status}).`,
        ),
      );
  }

  /**
   * Expects the signed-in account no longer to read the document's metadata.
   * Fred checks access before existence, so a deleted document answers 403
   * as well as 404.
   */
  @step
  async expectDocumentUnreadable(
    document: DocumentId,
    name: string,
  ): Promise<void> {
    const status = await this.readDocumentStatus(document, name);
    if (status === 200)
      throw new Error(
        reported(`The signed-in account still reads the document "${name}".`),
      );
    if (status !== 403 && status !== 404)
      throw new Error(
        reported(
          `Fred did not tell whether it holds the document "${name}" (HTTP ${status}).`,
        ),
      );
  }

  /** Deletes the recorded team if the signed-in account still lists its ID. */
  @step
  async deleteTeam(team: TeamId, name: string): Promise<void> {
    const { response, bootstrap } = await this.loadBootstrap();
    if (!userTeams(bootstrap).some((entry) => entry?.id === team.id))
      throw new Error(
        reported(
          `The team "${name}" is not in the signed-in user's team list, so it was not deleted.`,
        ),
      );
    const { authorization, base } = await controlPlane(response);
    // Checked by status only, and a call that fails is named without its
    // error: the message of either would list the request's headers, and with
    // them the token and the cookies.
    const deleted = await this.page.request
      .delete(`${base}/teams/${encodeURIComponent(team.id)}`, {
        headers: { authorization },
      })
      .catch(() => {
        throw new Error(
          reported(`Fred did not answer the deletion of the team "${name}".`),
        );
      });
    if (!deleted.ok())
      throw new Error(
        reported(
          `Fred did not delete the team "${name}" (HTTP ${deleted.status()}).`,
        ),
      );
  }

  /**
   * Accepts the team administrator charter for the signed-in account when
   * Fred enables the charter and the account has not accepted its current
   * version. Until then, Fred shows the charter in place of every page of a
   * team the account administers.
   */
  @step
  async acceptTeamAdminCharter(): Promise<void> {
    const { response, bootstrap } = await this.loadBootstrap();
    if (fieldsOf(bootstrap)?.team_admin_charter_enabled !== true) return;
    const { authorization, base } = await controlPlane(response);
    const url = `${base}/team-admin-charter`;
    // Checked by status only, as for a deletion: a message would list the token.
    const read = await this.page.request
      .get(url, { headers: { authorization } })
      .catch(() => {
        throw new Error(
          reported("Fred did not answer the read of the charter's acceptance."),
        );
      });
    if (!read.ok())
      throw new Error(
        reported(
          `Fred did not read the charter's acceptance (HTTP ${read.status()}).`,
        ),
      );
    if (fieldsOf(await read.json().catch(() => null)) !== undefined) return;
    const accepted = await this.page.request
      .post(url, { headers: { authorization } })
      .catch(() => {
        throw new Error(
          reported("Fred did not answer the acceptance of the charter."),
        );
      });
    if (!accepted.ok())
      throw new Error(
        reported(
          `Fred did not accept the team administrator charter (HTTP ${accepted.status()}).`,
        ),
      );
  }

  /** The status of a read of a document's metadata, with the signed-in account's token. */
  private async readDocumentStatus(
    document: DocumentId,
    name: string,
  ): Promise<number> {
    const { response } = await this.loadBootstrap();
    const { authorization } = await controlPlane(response);
    // Checked by status only, as for a deletion: a message would list the token.
    const read = await this.page.request
      .get(
        `${document.base}/documents/metadata/${encodeURIComponent(document.uid)}`,
        { headers: { authorization } },
      )
      .catch(() => {
        throw new Error(
          reported(`Fred did not answer the read of the document "${name}".`),
        );
      });
    return read.status();
  }

  /**
   * Waits for the bootstrap response after the new home page commits so a
   * response from the previous page cannot match. Reads the body immediately
   * because another navigation can discard it.
   */
  private async loadBootstrap(): Promise<
    Readonly<{ response: Response; bootstrap: unknown }>
  > {
    await this.page.goto("/", { waitUntil: "commit" }).catch(() => {
      throw new Error(
        reported("The home page could not be opened for team removal."),
      );
    });
    const response = await this.page
      .waitForResponse(isBootstrap, {
        timeout: FRED_START_TIMEOUT,
      })
      .catch(() => {
        throw new Error(
          reported("The team list response was not available for removal."),
        );
      });
    if (!response.ok())
      throw new Error(
        reported(`${BOOTSTRAP} did not load (HTTP ${response.status()}).`),
      );
    const bootstrap: unknown = await response.json().catch(() => {
      throw new Error(
        reported("The team list response could not be read for removal."),
      );
    });
    return { response, bootstrap };
  }
}

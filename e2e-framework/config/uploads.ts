// The files the tests upload: those of `test-data/uploads/`, each named in
// the union `UploadFile` or `PictureFile`, whose paths are resolved from the
// project's folder. `changed/` holds a file of the same name and another size
// for each document.
import { statSync } from "node:fs";
import { join } from "node:path";
import { PROJECT_ROOT } from "./environment.ts";

/**
 * A document. The document list uses the uploaded file's original name. The
 * office files and the PDF hold the two lines of `e2e-sample.txt`.
 */
export type UploadFile =
  "e2e-sample.txt" | "e2e-table.csv" | "e2e-code.txt" | OfficeFile;

/**
 * The code that `e2e-code.txt` alone holds: an agent can give it only from
 * that document.
 */
export const DOCUMENT_CODE = "QUOKKA-7319";

/** A document in an office or PDF format, one page, slide or sheet long. */
export type OfficeFile =
  "e2e-sample.pdf" | "e2e-sample.docx" | "e2e-sample.pptx" | "e2e-sample.xlsx";

/** The office files and the PDF, for the cases that upload each format. */
export const OFFICE_FILES: readonly OfficeFile[] = [
  "e2e-sample.pdf",
  "e2e-sample.docx",
  "e2e-sample.pptx",
  "e2e-sample.xlsx",
];

/** A line every office file and the PDF hold. */
export const OFFICE_FILE_TEXT = "This file checks that uploads work.";

/** A document's content: the original one or the one that replaces it. */
export type UploadVersion = "original" | "changed";

/** A profile picture. */
export type PictureFile = "e2e-picture.png";

const UPLOADS_FOLDER = join(PROJECT_ROOT, "test-data", "uploads");

/** The path of a document the tests upload. */
export function uploadPath(
  file: UploadFile,
  version: UploadVersion = "original",
): string {
  return version === "original"
    ? join(UPLOADS_FOLDER, file)
    : join(UPLOADS_FOLDER, "changed", file);
}

/** The size of a document in bytes. */
export function uploadSize(file: UploadFile, version: UploadVersion): number {
  return statSync(uploadPath(file, version)).size;
}

/** The path of a picture the tests import. */
export function picturePath(file: PictureFile): string {
  return join(UPLOADS_FOLDER, file);
}

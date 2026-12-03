## Why

The functional suite uploads only text and CSV files, and never checks that
the documents of a deleted folder go with it.

## What changes

- Minimal sample files: a one-page PDF, a Word file, a one-slide presentation
  and a one-sheet workbook, each holding the two lines of `e2e-sample.txt`.
- Cases: each of them is processed to "Done"; the extracted text of a PDF and
  of a Word file, the preview's "Raw" tab, shows their text; a member can no
  longer read a document once its only folder is deleted.
- The Fred API adapter records a document's UID from its folder's document
  list and reads its metadata. Fred checks access before existence, so a
  deleted document answers 403 as well as 404.

Non-goals: the preview's "File" tab, which shows a PDF in a viewer whose
text the page does not hold, and renders office files through LibreOffice on
the server.

## Capabilities

- `test-files` adds the cases.

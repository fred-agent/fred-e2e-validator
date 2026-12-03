## 1. Cases

- [x] 1.1 Add the sample files and the `OfficeFile` type, with the line they share.
- [x] 1.2 Add the processing case for each file, and the extracted text of a PDF and a Word file through the preview's "Raw" tab.
- [x] 1.3 Record a document's UID and read its metadata in the Fred API adapter, and add the case of a deleted folder's documents. Use [API testing](https://playwright.dev/docs/api-testing).

## 2. Verification

- [x] 2.1 Against a local Fred: the PDF, Word and presentation files reach "Done", both extracted texts show, and the deleted folder's document can no longer be read. The workbook ends in "Error" where the server's LibreOffice has no spreadsheet component.
- [x] 2.2 Verify repository file formatting, type checks, lint and secret scanning.
- [ ] 2.3 Every case passes on a shared pre-production environment, the workbook included.

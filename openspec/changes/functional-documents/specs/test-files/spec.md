## ADDED Requirements

### Requirement: Office files and deleted folders

The functional suite SHALL upload a PDF, a Word file, a presentation and a
workbook and expect each to reach "Done"; SHALL expect the extracted text of
the PDF and of the Word file to show their text; and SHALL expect a member who
could read a document no longer to read it once its only folder is deleted.

#### Scenario: An office file

- **WHEN** a member uploads `e2e-sample.docx` with processing
- **THEN** it reaches "Done" and its extracted text shows "This file checks that uploads work."

#### Scenario: A deleted folder

- **WHEN** a member deletes the only folder of a document they could read
- **THEN** reading the document's metadata answers 403 or 404

# Rotunda Do Now

The Senate floor uses the Rotunda palette and pixel lettering. It shows every
active student in the selected class in first-name order, with one lamp per
student. The floor checks for updates every 10 seconds.

## Apps Script deployment

Create a standalone Apps Script project in the school Google Workspace. Copy
`Code.gs` into its script file and copy `Senate.html.template` into an HTML
file named `Senate`. Deploy as the owner with access restricted to the school
Workspace. Access to the spreadsheet stays with the deployment owner. The app
requires the active account's email from Apps Script and fails closed if the
Workspace does not make it available. Confirm authorization with both a teacher
and a student account before enabling the link.

Set the script property `ROSTER_SHEET_ID` to the private teacher spreadsheet ID.
Add the following tabs and headers in the order shown. Reuse the existing `Rosters` tab in AP Gov Student Responses. Its period and canonical names match Concept Practice. Use the same class labels in the teacher tab.

| Tab | Columns, in order |
| --- | --- |
| Rosters (existing) | Period, Student |
| Rotunda Teachers | Email, Classroom, Active |
| Rotunda Do Now | Activity Date, Classroom, Student, Submitted At, Climb ID |

Give each teacher one active row per assigned classroom. Keep teacher email
addresses and the spreadsheet configuration out of the public repository.
The period and canonical roster name identify one desk. The presentation shows
first names, including the same preferred names as Concept Practice.

The `rotunda-teacher-mode` link in `rotunda.html` opens the school Apps Script.
The deployed board verifies teacher access on each classroom read.

[APG Student Services](../../docs/ARCHITECTURE.md#apg-student-services)
records classroom completions in the background. After a daily climb,
`Scoring.gs` checks the session against the score service and records one
completion for the student and school date. Guest climbs leave classroom
desks unlit. Scores stay in the separate score service.

The board and Student Services have separate deployments. Keep the existing
URLs and private roster settings. For a change that depends on new completion
logic, update Student Services first and verify the board before publishing
the client. The repository’s `exit-ticket-script.gs` is a template only.

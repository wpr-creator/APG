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

Set the `rotunda-teacher-mode` link in `rotunda.html` to the deployed
Apps Script `/exec` URL. Rotunda uses this deployment for both Teacher Mode
in Settings and student completion from the daily results screen. The script verifies classroom access on every board read.
After deploying the current Senate template, test the Apps Script URL with a
completed test climb and period/name in the URL fragment. Once verified, set
`data-auto-completion="true"` on the Teacher Mode link and publish Rotunda.
Today’s signed-in results then open the completion page automatically with
the selected roster identity. The manual completion link remains a fallback. Use a date in the board to view historical
completion. Each new date has its own records. The score service confirms that
the climb was completed for the current school day. The classroom sheet
contains no scores or answers.

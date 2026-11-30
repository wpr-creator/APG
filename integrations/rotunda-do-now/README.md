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

Student completion is recorded in the background by the school submission
collector, `exit-ticket-script.gs`. After the score service completes a daily
climb, Rotunda submits its session and the period and initials selected at
the start. The collector confirms that the session finished today and matches
the period and roster label before it records a single completion. Students
stay on the results screen. Guest climbs do not light classroom desks.

Deploy the collector to the existing school collector URL before publishing
frontend changes. Keep the private preferred-name configuration in place.
The completion tab contains verification and timing information, with scores
remaining in the score service.

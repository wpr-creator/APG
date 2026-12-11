# AP Gov game check-in

The school-only Apps Script page asks students to select a period and name, opens the APG game, and automatically records completion when the game reaches its final state. The public game can also run on its own. It sends only a completion message with a random frame identifier and receives no roster or spreadsheet data.

## Connect the game from either laptop

Add this import to the game's JavaScript module, adjusting the relative path when the game is in a subfolder.

```js
import { recordClassroomCompletion } from './game-completion.js';
```

Call `recordClassroomCompletion()` in the game's existing success handler once the entire required game is complete. Leave it out of initialization, checkpoints, previews, starting over, and quit paths. For an existing classic script, a dynamic import at that same point also works.

```js
import('./game-completion.js').then(({recordClassroomCompletion}) => recordClassroomCompletion());
```

Publish the game's HTML and assets to GitHub Pages. This starter has no student-facing link until the final game path is known.

## Configure the separate school Apps Script

Use a new project under the school account. Copy `Code.gs`, `Game.html.template` (copy its contents into an HTML file named `Game`), and the manifest into it. Keep the current Senate Floor project separate. Set these script properties in the new project.

| Property | Value |
| --- | --- |
| `ROSTER_SHEET_ID` | ID of the existing private AP Gov Student Responses spreadsheet |
| `GAME_URL` | Published APG game URL, such as `https://wpr-creator.github.io/APG/example-game.html`. A same-page hash is supported. |
| `ACTIVITY_ID` | Stable lowercase slug for this assignment. Use a new slug for a new assignment that should earn its own completion. |
| `ACTIVITY_TITLE` | Student-facing title for the check-in screen |
| `GAME_COMPLETION_SECRET` | A private random value of at least 32 characters. Generate locally with `openssl rand -hex 32`. |

The script reads the existing `Rosters` tab in this column order: Period, Student, School Email, Preferred First Name. The email and preferred-name fields can be blank. Students signed in with an email on the roster can select only their own roster entries. Names without a mapped email are available to signed-in school accounts that have no roster match. Fill the email column for any entries with the same display name. Students see a first name and last initial. The private spreadsheet gains a `Game Completions` tab when it records the first finish. It stores the activity, period, display name, timestamp, and an opaque roster key. It records once per assignment and roster entry, even if the save is retried.

Deploy as **Web app**, running as the school account that owns or can edit the sheet, with access set to **Anyone within O’Farrell**. Share the deployed school web app URL as the student assignment link. Use the public GitHub Pages URL for untracked play. The check-in uses the existing school Google session and has no separate Google sign-in button.

Try the deployed link with a student account covered by the roster. Finish the actual game and check the private tab. Reload and finish again, confirm the row count stays the same, and test that an account outside the school is denied. If school policy prevents the app from seeing a school account, the screen rejects access. See [Google's Apps Script deployment guide](https://developers.google.com/apps-script/guides/web) and [session identity reference](https://developers.google.com/apps-script/reference/base/session).

The tracker is for completion credit. The game reports its finishing state from the browser, so this workflow does not verify answers or grades on the server.

## Red Tape entry and guest play

`bill-to-regulation.html` offers Class check-in and Play as a guest for ordinary public visits. Keep the deployed school's `GAME_URL` pointing to that stable URL: embedded visits bypass the chooser and open the game directly, so the existing classroom handshake continues. The lesson resource now points to the public chooser; the existing direct school assignment URL remains valid. No Apps Script redeployment or broader access is needed for this change.

Guest play uses `games/bill-to-regulation/?guest=1`, a separate browser save, and no period/name selection. Explicit guest mode refuses classroom completion in both the game and shared bridge, including when a school nonce arrives. The guest route is practice, without class completion credit. Keep class and guest modes separate when changing the game’s final success hook.

## Room for Discretion (December 11)

The existing school GAME_URL may remain `bill-to-regulation.html`: that stable alias now preserves query/hash and redirects to the new `room-for-discretion.html` main adventure. The same assignment ID and server duplicate protection remain; students with an existing completion for that assignment do not gain a second row. New main registers the wrapper handshake early and reports only after every encounter, five-stage ordering and two saved explanations. Guest is isolated. Bonus Red Tape (`bonus=1`) does not report completion. No Apps Script deployment, roster or student-record change is part of this release.

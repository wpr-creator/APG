# Liberty Bells teacher display

The display reads the existing owner-only Concept Practice completion tracker. It uses the two period tabs, the tracked Done values, and the release checkbox at `1A!G3`. The browser receives only display labels, completion flags, the release flag, and the feed status.

Install `ConceptBells.gs` and the contents of `LibertyBells.html.template` as an HTML file named `LibertyBells` in the school Senate Floor Apps Script project. Set the private script property `CONCEPT_COMPLETION_TRACKER_ID` to the completion tracker spreadsheet ID. In the existing `doGet(event)`, add this route above the Senate Floor default.

```js
if (event?.parameter?.mode === 'concept-bells') return conceptBellsPage_();
```

Create a separate web app deployment that executes as the owner and has access set to Only myself. Open its deployment URL with `?mode=concept-bells`. Preserve the existing Senate Floor deployment. The page and every data request check that the active school account matches the deployment owner. The default Senate Floor route and its settings remain separate. Choose 1A or 2B on the board. The display polls every 18 seconds when visible. Use the browser's full-screen command if the Apps Script frame does not allow the page button.

Bell sound is on by default. Click anywhere on the board or use a keyboard control once after opening it so the browser can start audio. A live poll rings for newly completed practices in the displayed period. Opening the display, switching periods, and unchanged polls stay silent.

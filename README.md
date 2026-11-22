# Louis

Small practice websites for Louis. Each one lives in its own folder and is served by GitHub Pages.

| Folder | What | Notes / sources |
| --- | --- | --- |
| [`english-test/`](english-test/) | English test practice, November 2026 | `English Test | November 2026/` (goal, teacher email; notebook photos kept local) |

## How the English site works

- Plain static files: `index.html`, `style.css`, `app.js`, `questions.js`. No build step.
- `questions.js` is the question bank, one section per teacher topic. Most items come straight from Louis's notebook; the generators mix them into 12 random questions per quiz.
- Scores are saved in the browser first (works offline), then synced to a Google Sheet so every device sees the same progress. See **Score sync** below.
- A topic is **mastered** after three scores of 80%+ (10/12). Readiness = stars earned / 21.
- **Players:** each device can hold several players ("Who's practising?"). Each player has a player code
  (Louis's is `louis`) to open the same scores on another device. Data saved before profiles existed belongs to Louis.

Preview locally: `python3 -m http.server` from this folder, then open http://localhost:8000/english-test/.

## Publishing

The repo is meant to be published with GitHub Pages (Settings → Pages → Deploy from branch `main`, folder `/`).
Because `antoinedesir.github.io` uses the custom domain `antoinedesir.com`, this repo then appears at
`https://antoinedesir.com/Louis/` and the English site at `https://antoinedesir.com/Louis/english-test/`.

## Score sync (across devices)

Scores go to a Google Sheet through a small Google Apps Script: one row per result, with the player's name.

1. Create a Google Sheet → **Extensions → Apps Script** (open it *from the Sheet*) → paste [`english-test/sync/apps-script.gs`](english-test/sync/apps-script.gs) → save.
2. **Project Settings → Script properties** → add `FAMILY_CODE` = a code of your choice.
3. **Deploy → New deployment → Web app**: Execute as *Me*, Who has access **Anyone** (not "Anyone with Google account").
4. Put the `/exec` URL in [`english-test/config.js`](english-test/config.js), commit and push.
5. On each device: **Progress** → enter the family code once. Or send the **invite link** (Progress → "Copy invite link for friends"), which connects the device automatically.

**Check:** open `<exec URL>?code=test` in a private window. You should see `{"ok":false,"error":"code"}`.
A Google sign-in or "Access denied" page means step 3 is wrong.

**After changing the script:** Deploy → Manage deployments → ✏️ → Version: *New version* → Deploy. Saving alone doesn't update the live app.

Friends only download their own players' scores. Anyone with the invite link can add rows to the Sheet, so share it only with families you know.
To reset someone's scores, delete their rows in the Sheet.

# Louis

Small practice websites for Louis. Each one lives in its own folder and is served by GitHub Pages.

| Site folder | What | Source material |
| --- | --- | --- |
| [`2026-11-english/`](2026-11-english/) | English test practice | [`materials/2026-11-english/`](materials/2026-11-english/) (goal, teacher email) |
| [`2026-11-geography/`](2026-11-geography/) | Southeast Asia map quest | [`materials/2026-11-geography/`](materials/2026-11-geography/) (first draft of the page) |
| [`2026-12-history/`](2026-12-history/) | French Republic dates | `materials/2026-12-history/` |
| [`2026-12-french/`](2026-12-french/) | French grammar: nature des mots, verbe / sujet / complément, genre et nombre | `materials/2026-12-french/` |

## Folder layout

- **One folder per test, named `YYYY-MM-subject/`** (the month of the test), so a second English or French test simply gets its own folder, e.g. `2027-02-english/`.
- **`materials/YYYY-MM-subject/`** holds what the site was built from. Put notebook photos and teacher instructions in its `Raw/` subfolder: every `Raw/` is ignored by git (large files, and the repo is public).
- **`index.html`** at the root lists all the sites. Add a link there for each new test.
- **`english-test/`** only contains a redirect. It is the old address of the November 2026 English site, which was shared with Louis's classmates (invite links ending in `#join=…`). Do not delete it.

## How the English site works (`2026-11-english/`)

- Plain static files: `index.html`, `style.css`, `app.js`, `questions.js`. No build step.
- `questions.js` is the question bank, one section per teacher topic. Most items come straight from Louis's notebook; the generators mix them into 12 random questions per quiz.
- Scores are saved in the browser first (works offline), then synced to a Google Sheet so every device sees the same progress. See **Score sync** below.
- A topic is **mastered** after three scores of 80%+ (10/12). Readiness = stars earned / 21.
- **Players:** each device can hold several players ("Who's practising?"). Each player has a player code
  (Louis's is `louis`) to open the same scores on another device. Data saved before profiles existed belongs to Louis.

Preview locally: `python3 -m http.server` from this folder, then open http://localhost:8000/.

## Publishing

The repo is meant to be published with GitHub Pages (Settings → Pages → Deploy from branch `main`, folder `/`).
Because `antoinedesir.github.io` uses the custom domain `antoinedesir.com`, this repo then appears at
`https://antoinedesir.com/Louis/` and each site at `https://antoinedesir.com/Louis/<folder>/`.

## Keeping the tests separate

- The English link and invite links shared so far open `/english-test/`, which forwards to `/2026-11-english/` and keeps the invite code. The English site has no navigation to the master page or the other tests.
- English scores still use only `2026-11-english/config.js`, `2026-11-english/sync.js`, and the existing Google Sheet. Neither geography nor history loads that sync code or uses its family code.
- Geography's score lasts for the current challenge. History stores only its best full-test score in this browser under `louis-history-best-v1`. French stores its best score per activity under `louis-french-best-v1`; its word and sentence bank is `2026-12-french/data.js`.
- GitHub Pages serves these files publicly. A direct English link does not show the other tests, but it is **not an access restriction**: someone who knows or guesses the master URL can open the other pages. Private access would require separate hosting with authentication.

## Score sync (across devices)

Scores go to a Google Sheet through a small Google Apps Script: one row per result, with the player's name.

1. Create a Google Sheet → **Extensions → Apps Script** (open it *from the Sheet*) → paste [`2026-11-english/sync/apps-script.gs`](2026-11-english/sync/apps-script.gs) → save.
2. **Project Settings → Script properties** → add `FAMILY_CODE` = a code of your choice.
3. **Deploy → New deployment → Web app**: Execute as *Me*, Who has access **Anyone** (not "Anyone with Google account").
4. Put the `/exec` URL in [`2026-11-english/config.js`](2026-11-english/config.js), commit and push.
5. On each device: **Progress** → enter the family code once. Or send the **invite link** (Progress → "Copy invite link for friends"), which connects the device automatically.

**Check:** open `<exec URL>?code=test` in a private window. You should see `{"ok":false,"error":"code"}`.
A Google sign-in or "Access denied" page means step 3 is wrong.

**After changing the script:** Deploy → Manage deployments → ✏️ → Version: *New version* → Deploy. Saving alone doesn't update the live app.

Friends only download their own players' scores. Anyone with the invite link can add rows to the Sheet, so share it only with families you know.
To reset someone's scores, delete their rows in the Sheet.

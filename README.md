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

Preview locally: `python3 -m http.server` from this folder, then open http://localhost:8000/english-test/.

## Publishing

The repo is meant to be published with GitHub Pages (Settings → Pages → Deploy from branch `main`, folder `/`).
Because `antoinedesir.github.io` uses the custom domain `antoinedesir.com`, this repo then appears at
`https://antoinedesir.com/Louis/` and the English site at `https://antoinedesir.com/Louis/english-test/`.

## Score sync (across devices)

Scores go to a Google Sheet through a small Google Apps Script. It's free, needs no other account, and you can read the scores in the Sheet.

1. Create a Google Sheet → **Extensions → Apps Script** → paste [`english-test/sync/apps-script.gs`](english-test/sync/apps-script.gs) → save.
2. **Project Settings → Script properties** → add `FAMILY_CODE` = a code of your choice.
3. **Deploy → New deployment → Web app**, Execute as *Me*, access *Anyone* → copy the `/exec` URL.
4. Put the URL in [`english-test/config.js`](english-test/config.js), commit and push.
5. On each device: open the site → **Progress** → enter the family code once.

The URL is public but useless without the family code, and the code is never stored in the repo.
Each result has a unique id, so nothing gets counted twice. Results made offline upload when the connection comes back.
To reset scores, delete the rows in the Sheet.

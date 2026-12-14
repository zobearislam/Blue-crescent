# Blue Crescent 🌙

[![Check quizzes](https://github.com/zobearislam/Blue-crescent/actions/workflows/check.yml/badge.svg)](https://github.com/zobearislam/Blue-crescent/actions/workflows/check.yml)

Lessons > subjects > chapters > subchapters, with Duolingo-style quizzes. A big subject can also hold sub-subjects at the end of its list. Baby blue and baby red checkerboard everywhere.

**Live site:** <https://zobearislam.github.io/Blue-crescent/>

## Features

- **Folders become lessons.** Add a folder with a `quiz.json` and it shows up — no code changes.
- **Quizzes** with multiple choice, typed answers, explanations, hearts, and a re-test of wrong answers at the end.
- **For You** picks unfinished quizzes and a daily mix based on what you have done.
- **Progress, XP, streaks, achievements** saved in the browser, and synced when you sign in with GitHub or Google (Supabase).
- **Games** — Memory Match, Speed Math, Word Scramble and Orbit Lab.
- **Leaderboard**, suggestions board and a printable WWI timeline.
- **Installable PWA** with a service worker for offline visits and fast repeat loads.
- **Accessible** — keyboard search with a combobox, skip links, live regions for quiz feedback, reduced-motion support and focus-visible styles.

## Adding folders in the repo

Just create them. No other file needs editing:

```
lessons/
└── science/                 ← subject folder
    ├── subject.json         ← optional: {"name": "Science", "icon": "🔬"}
    ├── animals/             ← chapter folder
    │   ├── quiz.json
    │   └── groups/          ← subchapter folder
    │       └── quiz.json
    └── zz-astrology-and-astronomy/   ← sub-subject (listed after chapters)
        ├── subsubject.json
        ├── 01-the-sun/
        │   └── quiz.json
        └── 02-the-moon/
            └── quiz.json
```

- Folder names become the display names ("ancient-rome" → "Ancient rome"). A leading number sets the order and is hidden ("01-egypt" → "Egypt"). A leading `zz-` is also hidden and sorts to the end ("zz-sky" → "Sky").
- A chapter can hold its own `quiz.json`, subchapter folders, or both. Subchapters are folders inside the chapter, each with a `quiz.json`.
- If a chapter has subchapters, the site lists them and also shows the chapter quiz when `quiz.json` is there.
- A **sub-subject** divides a big subject. Put `subsubject.json` in a folder directly under the subject. Child folders are chapters (each with a `quiz.json`), not subchapters. Sub-subjects show after that subject's own chapters.
- `subsubject.json` can set `name`, `icon`, `blurb`, and chapter labels: `{"name":"Astrology and astronomy","icon":"🌌","blurb":"Easy quizzes first.","chapters":[{"id":"01-the-sun","name":"The Sun","level":"Easy"}]}`.
- In `lessons.json`, set `"hasQuiz": false` on a chapter that only contains subchapters.
- `subject.json` is optional and sets a nicer name and emoji.
- A new folder appears on the site within a couple of minutes of pushing (GitHub Pages rebuild plus a short cache).
- `lessons/lessons.json` is optional now. Use it only to override names or icons.
- Git does not keep empty folders, so every chapter or subchapter needs a `quiz.json` inside it.

A GitHub Action checks every quiz and rebuilds `lessons/index.json`, which the site reads to find folders.

You can also add subjects, chapters and quizzes from the site itself (the "+" buttons). Those are saved on that device only.

## quiz.json

```json
{
  "title": "Optional title",
  "info": ["Optional intro paragraph.", "Another one. Delete this field to skip the intro."],
  "questions": [
    { "q": "Pick one", "options": ["A", "B", "C"], "answer": 1, "explain": "Optional" },
    { "q": "Type it", "type": "text", "answer": ["accepted", "also accepted"] }
  ]
}
```

`answer` for multiple choice is the position of the right option, starting at 0.
Three hearts per run. Wrong answers come back at the end.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | Single-page app shell (lessons, search, For You, quizzes). |
| `games.html`, `leaderboard.html`, `profile.html`, `suggestions.html`, `timeline.html` | Standalone pages wired together by `js/nav.js`. |
| `css/styles.css` | Shared royal-gold theme. |
| `js/app.js` | Lesson discovery, routing, search and the quiz engine. |
| `js/user.js` | Local progress, XP, streaks, hearts and achievements. |
| `js/auth.js` | Supabase sign-in and progress sync. |
| `lessons/` | Lesson content as folders and `quiz.json` files. |
| `scripts/check.py` | Validates every quiz and rewrites `lessons/index.json`. |
| `supabase/*.sql` | Table definitions for progress, leaderboard, suggestions and dev news. |
| `sw.js`, `manifest.webmanifest` | PWA caching and install metadata. |

## Run it locally

The pages fetch JSON, so open them through a web server rather than `file://`:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Validate quizzes and rebuild the index exactly like CI:

```bash
python3 scripts/check.py
```

## Deploying

Pushes to `main` are served by GitHub Pages. The `Check quizzes` workflow validates every `quiz.json`, commits an updated `lessons/index.json` when needed, and asks Pages to rebuild. Pull requests run the validation only.

## Privacy

Progress works signed out (stored in your browser). Sign-in is optional and only used to sync progress and show the leaderboard. See [privacy.html](privacy.html).

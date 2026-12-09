# My 2026 on Vinyl

Seven moments from Nate Hansen's 2026, each one a record you can play. A live "Most played" list counts what visitors play, and every visitor can make a record for their own year and add it to a shared wall.

Pure static site: HTML, CSS and ES modules. No build step, no npm, no libraries. The only external requests are Google Fonts and the Supabase REST API.

## Run it locally

```
node server.js 5173
```

Then open http://127.0.0.1:5173/ . ES modules do not load from `file://`, so use the server (any static server works).

## Edit the content

The seven records live in `data/moments.js`, the "By the numbers" figures in `data/numbers.js`, and the books and podcasts in `data/listening.js`. The comment at the top of each file explains every field.

- Wording: edit `title`, `line` (the factual sentence) and `why` (the pull quote) for each record.
- Numbers inside a record: the `numbers` array for each record in `moments.js`. (The old `NUMBERS` list at the bottom of `moments.js` is no longer shown; the home page reads `data/numbers.js`.)
- Photos: put an image in `assets/` and set `photo: 'assets/your-photo.jpg'` on a record. It is used inside the cover and in the takeover. Update `alt` to describe it.
- The `<noscript>` block in `index.html` repeats the seven moments as plain text. If you change wording in `moments.js`, change it there too.
- Featuring marks: each record has a `marks` list (`name`, `src`, `href`, `ratio`, optional `thirdParty`, `tag`, `size`). Logos live in `assets/logos/` as one-color files; the site paints them in the record's color, so they never go on a cover. Set `SHOW_THIRD_PARTY_MARKS = false` at the top of `moments.js` to show EY, IRONMAN and NCAA as plain typeset names instead of their logos.
- The photo in the "About this year" section is `assets/nate-900.jpg` and `assets/nate-1600.jpg` (the browser picks one).

## By the numbers (`data/numbers.js`)

The home page shows these as a row of cards you can scroll sideways. Every card opens its own page, `number.html?n=<id>`, with a cover for the number, the story, an optional chart, highlights, the records it goes with, and links to the previous and next number.

- To fill one in, set its `value` (for example `value: 412.6`). Anything with `value: null` is hidden everywhere: no card, no page, no link. Never put a guess in; leave it `null` until you have the real figure.
- `display` prints the number differently, e.g. `display: '1.2B'` for 1,200,000,000.
- `story` is a list of paragraphs. `highlights` is a list of small figures. `related` lists record ids (`bracket`, `sold`, `boulder`, `ey`, `mayflower`, `thirty`, `montana`).
- A chart: set `series` to `{ label: 'Miles run by month', points: [{ k: 'Jan', v: 22 }, { k: 'Feb', v: 28 }] }`. Leave it `null` for no chart. Screen readers get the same values as a table.
- Order on the page is the order in the file. Empty parts are left off and the page still looks finished.
- `SHOW_BABY` at the top of the file: set it to `false` to hide both the "Baby Hansen" cover in "Coming in 2027" and the baby number.
- `href: 'listening.html'` on books and podcasts sends those cards to the listening page, but only once `data/listening.js` has something in it. Until then they open their own number page.

## What I listened to (`data/listening.js`)

`BOOKS` and `PODCASTS` are empty for now, so `listening.html` is not linked anywhere (opened directly it says "Nothing here yet"). Add an entry and the page and its footer link appear on their own:

```js
{ id: 'shoe-dog', title: 'Shoe Dog', author: 'Phil Knight', favorite: true, note: 'One line about it.', theme: 'orange', month: 3 }
```

Every book and podcast gets a cover drawn by the site from its title and author (the same four cover designs and seven colors visitors use). No real cover art. `favorite: true` pins it to the Favorites row with its `note`. `theme` and `month` are optional.

## Narration

Each record has a `script` (shown as the "Read along" transcript) and an `audio` path. `SITE.intro` is the short welcome read on a title card before track one of Play the year.

1. Record or generate an MP3 per record and save them as `assets/audio/bracket.mp3`, `sold.mp3`, `boulder.mp3`, `ey.mp3`, `mayflower.mp3`, `thirty.mp3`, `montana.mp3`, plus `intro.mp3`.
2. Set each `audio: ''` in `data/moments.js` to its path, for example `audio: 'assets/audio/boulder.mp3'`.

That is all. With a file, Play reads the record aloud and the record turns exactly as long as it plays; there is a scrub bar with elapsed and total time (tap, drag, or arrow keys), the takeover's sound button becomes Voice on / Voice muted, and Play the year moves on when each narration ends. Without a file (or if one fails to load) the record plays on the timer as before and the transcript is still there. Audio never starts without a tap and pauses when the tab is hidden or the record closes.

## Wording

Visitor-facing copy uses plain words: record, cover, play, make, "Most played", "Records made by visitors" (the wall). Some code names still use the older record-press vocabulary (`plant`, `crate`, `sleeve`, `press`, `spin`, and the `#/crate/<id>` share links). Those are internal and stay as they are so existing links and the database keep working.

## Shared data (Supabase)

1. Run `supabase/schema.sql` in the Supabase SQL editor.
2. Fill in `config.js`:

```js
window.YIR_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-ANON-KEY",
  siteUrl: "https://natehansen10.github.io/2026-pressed/"
};
```

With `config.js` blank the site runs in local mode: plays and visitor records are saved in this browser only, and the UI says so ("saved on this device"). If the remote save fails, the record is kept locally and the form shows an inline message with Retry.

## Test modes

- `?mock=remote` simulates the remote backend with latency and occasional failures.
- `?mock=remote&fail=1` forces every remote call to fail (error and retry states).
- `?mock=local` forces local mode even when `config.js` is filled in.
- `number.html?n=prs` opens one number. An unknown or empty id shows "That number isn’t here".

Mock and local modes keep their own "what I played" and "records I made" lists, so testing never blocks a real first play.

## Deploy to GitHub Pages

All paths are relative, so it works under a subpath. If the repo is not named `2026-pressed`, replace `https://natehansen10.github.io/2026-pressed/` in `index.html`, `number.html` and `listening.html` (canonical and Open Graph tags) and `config.js` (`siteUrl`).

After changing CSS or JS, bump the `?v=` number everywhere (all three pages, `cover.html`, and the imports at the top of each file in `js/`) so browsers fetch the new files. It is `?v=6` now.

`cover.html` renders the share images (`?og`, `?cover`, `?icon`, `?sheet`). It is a tool, not part of the site. The contest cover ships as `assets/cover-3x2.png` and a smaller `assets/cover-3x2.jpg` for upload forms with size caps.

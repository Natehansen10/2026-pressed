/*
  MY 2026 ON VINYL.  Content file. Everything a visitor reads lives here.

  HOW TO EDIT WORDING
  - Change any string between quotes. Keep the quotes. Save, refresh, done.
  - `line` is the factual sentence. `why` is the pull quote in your own voice.
  - `numbers` are the big figures in each record's notes. Each one is { value, label }.
    Only put real numbers here.
  - Avoid em dashes and emoji, they break the house style.
  - The <noscript> block at the bottom of index.html repeats these seven moments as
    plain text for browsers without JavaScript. If you change a line here, change it there too.

  HOW TO ADD A REAL PHOTO TO A RECORD (optional)
  1. Put a square-ish JPG in assets/, for example assets/boulder.jpg (keep it under 200KB, 1200px is plenty).
  2. Set that record's photo field:   photo: 'assets/boulder.jpg',
     (relative path, no leading slash, so it works on GitHub Pages).
  3. The cover prints the photo as a duotone in the record's color under the type,
     and the record takeover shows it as a print beside the notes.
  photoAlt says what is in the photo, for screen readers.
  Leave photo: '' to keep the pure typographic cover.

  MARKS (the small "Featuring" logos under the numbers, and in the "Seven moments" rows)
  - Each record has marks: [{ name, src, href, ratio, thirdParty, tag }]. Only name is required.
      name        what a screen reader says, and the typeset fallback text
      src         a single-color SVG or PNG in assets/logos/ (only its shape is used; the site
                  paints it in the record's color, so any fill color is fine)
      href        optional link, opens in a new tab
      ratio       width / height of the file, so the row lays out before the file loads
      thirdParty  true for other companies' trademarks (EY, IRONMAN, NCAA). These follow the
                  SHOW_THIRD_PARTY_MARKS switch below.
      tag         optional small typeset suffix, like '70.3' next to the IRONMAN mark
      size        optional nudge for a logo that reads small (1 is normal, 1.12 is a bit larger)
  - Leave src: '' (or delete the file) and the name is set in type instead of a logo.
  - Nothing here ever goes on a cover. Covers stay typographic.

  NARRATION (optional voice for each record)
  - script is what you say. It is always shown as the "Read along" transcript.
  - audio is the file, for example 'assets/audio/boulder.mp3'. Leave '' for no voice.
    Drop the MP3s in assets/audio/ with these names and set the paths; nothing else changes.
    With audio, Play reads the record aloud and the disc spins for exactly as long as it plays,
    and Play the year moves on when each narration ends. Without audio, records play on a timer.
  - SITE.intro is the short welcome read on the title card before track one of Play the year.

  THEMES
  - Each record points at one of the seven theme keys below. Colors come from the
    acquired.fm theme ramps: light (100), dark (1000), accent 400/500/600, and the cover color.
*/

/* Set to false to show EY, IRONMAN and NCAA as plain typeset names instead of their logos. */
export const SHOW_THIRD_PARTY_MARKS = true;

export const THEMES = {
  orange: { name: 'Orange', light: '#f7efe0', dark: '#5e2e00', a400: '#f5a759', a500: '#e88a2f', a600: '#c06a15', cover: '#f3e7d1' },
  coral:  { name: 'Coral',  light: '#f2e6e0', dark: '#4f0c0c', a400: '#e07878', a500: '#ba4d4d', a600: '#8a2727', cover: '#7d1f1c' },
  sage:   { name: 'Sage',   light: '#e1eed8', dark: '#183503', a400: '#7db852', a500: '#5fa832', a600: '#4a8022', cover: '#1f4108' },
  gold:   { name: 'Gold',   light: '#f7ebd1', dark: '#3d2d03', a400: '#d4b575', a500: '#c4a355', a600: '#a68a42', cover: '#f3e5c6' },
  cobalt: { name: 'Cobalt', light: '#e0e9f2', dark: '#16273c', a400: '#7d9fe8', a500: '#3865d0', a600: '#2952b5', cover: '#1f448f' },
  teal:   { name: 'Teal',   light: '#d7f3f1', dark: '#0c3b3a', a400: '#63bfbc', a500: '#3ca7a3', a600: '#2b8f8b', cover: '#0c3b3a' },
  brown:  { name: 'Brown',  light: '#f3ebe3', dark: '#2e1a0f', a400: '#c08e6f', a500: '#9a6847', a600: '#7a4f30', cover: '#dccab0' },
};

export const SITE = {
  name: 'Nate Hansen',
  year: 2026,
  portfolio: 'https://nate-hansen-portfolio.vercel.app/',
  story: {
    eyebrow: 'About this year',
    headline: 'Every year has a story.',
    body: [
      "I'm Nate Hansen, a Master of Accountancy student at BYU graduating in April 2027. Before that I played basketball at BYU in 2021 and 2022.",
      'This year my wife Lydia and I sold the business we started, I crossed a finish line in Boulder, spent a summer at EY, and put thirty projects on my portfolio.',
      "So I turned it into a record collection: seven records, and one I'm still working on.",
    ],
  },
  intro: {
    script: "Hey, I'm Nate. This is my 2026. I picked the moments that mattered most to me this year and turned each one into a record. Tap any of them and I'll tell you the story behind it. When you're done, make one for your own year and leave it here.",
    audio: '',
  },
};

export const RECORDS = [
  {
    id: 'bracket', side: 'A', track: 1, cat: 'NH-2026-01', theme: 'orange',
    month: 'MAR', when: 'March 2026',
    title: 'The Family Bracket',
    line: "March Madness 2026: I built a live scoreboard for our family's draft pool.",
    why: 'The first thing I built this year that my whole family actually used.',
    numbers: [],
    marks: [ { name: 'NCAA March Madness', src: 'assets/logos/march-madness.svg', href: '', ratio: 9.23, thirdParty: true } ],
    script: "Back in March, my family did a March Madness draft pool, so I built us a live scoreboard to keep track of it. It was a pretty small project, honestly. But it was the first thing I built this year that my whole family actually used, and that felt really good.",
    audio: '',
    photo: '',
    alt: "Cover for The Family Bracket, March 2026: a tournament bracket tree in fine lines, for the live scoreboard Nate built for his family's draft pool.",
  },
  {
    id: 'sold', side: 'A', track: 2, cat: 'NH-2026-02', theme: 'coral',
    month: 'MAY', when: 'May 2026',
    title: 'Sold',
    line: 'Lyds Skin Bar, the skin care business my wife Lydia and I co-founded in August 2022, sold in May 2026.',
    why: 'We built it from nothing. My favorite part was watching our work turn into something that made other people\u2019s lives better.',
    numbers: [ { value: '5.0', label: 'Google rating' }, { value: '230', label: 'Google reviews' }, { value: '2022 to 2026', label: 'Aug to May', small: true } ],
    marks: [ { name: 'Lyds Skin Bar', src: 'assets/logos/lyds.png', href: 'https://lydsskinbar.com', ratio: 3.5 } ],
    script: "In May, my wife Lydia and I sold Lyds Skin Bar. We started it in 2022, just two months after we got married, and we built it from nothing. By the time we sold it, it had a five star rating with 230 Google reviews. Selling it was exciting, but my favorite part was always seeing our work make other people's lives better.",
    audio: '',
    photo: 'assets/records/sold.jpg', photoAlt: 'Lydia and me by the Lyds Skin Bar sign',
    alt: 'Cover for Sold, May 2026: a cream rubber stamp reading SOLD and a small price tag noting 5.0 stars across 230 reviews, for Lyds Skin Bar.',
  },
  {
    id: 'boulder', side: 'A', track: 3, cat: 'NH-2026-03', theme: 'sage',
    month: 'JUN', when: 'June 2026',
    title: '70.3',
    line: 'Finished Ironman 70.3 Boulder.',
    why: 'Basketball was my creative outlet for most of my life. This was the first finish line since that chapter ended.',
    numbers: [ { value: '1.2', label: 'mile swim' }, { value: '56', label: 'mile bike' }, { value: '13.1', label: 'mile run' }, { value: '70.3', label: 'miles total' } ],
    marks: [ { name: 'IRONMAN 70.3', src: 'assets/logos/ironman.svg', href: '', ratio: 4.012, thirdParty: true, tag: '70.3' } ],
    script: "In June I finished the Ironman 70.3 in Boulder. That's a 1.2 mile swim, 56 miles on the bike, and a half marathon. Basketball was my creative outlet for most of my life, and when that ended I didn't really have anything like it. This was the first finish line I'd crossed since then, and it meant a lot.",
    audio: '',
    photo: 'assets/records/boulder.jpg', photoAlt: 'Crossing the finish line at Ironman 70.3 Boulder',
    alt: 'Cover for 70.3, June 2026: three bars drawn to scale for a 1.2 mile swim, 56 mile bike and 13.1 mile run at Ironman 70.3 Boulder.',
  },
  {
    id: 'ey', side: 'A', track: 4, cat: 'NH-2026-04', theme: 'gold',
    month: 'JUN to AUG', when: 'June to August 2026',
    title: 'Summer at EY',
    line: 'Assurance intern at EY in Salt Lake City. I start full time with EY in Los Angeles after I graduate.',
    why: 'Three months that turned into the job waiting for me after graduation.',
    numbers: [ { value: '3', label: 'months in Salt Lake City' } ],
    marks: [ { name: 'EY', src: 'assets/logos/ey.svg', href: '', ratio: 0.99, thirdParty: true } ],
    script: "This summer I was an assurance intern at EY in Salt Lake City. It turned into the job I'll have after graduation. I start full time with EY in Los Angeles once I finish my master's in April.",
    audio: '',
    photo: 'assets/records/ey.jpg', photoAlt: 'My team at the EY office',
    alt: 'Cover for Summer at EY, June to August 2026: ledger paper with ruled lines and red audit tick marks beside June, July and August.',
  },
  {
    id: 'mayflower', side: 'B', track: 1, cat: 'NH-2026-05', theme: 'cobalt',
    month: 'AUG', when: 'August 2026',
    title: 'Mayflower',
    line: 'Joined Mayflower Luxury Homes as AI and Operations Consultant, building tools like Construction Plan Takeoff and Mayflower Keystone for a custom home builder.',
    why: 'I get to turn ideas into tools a team uses every day.',
    numbers: [],
    marks: [ { name: 'Mayflower Luxury Homes', src: 'assets/logos/mayflower.png', href: 'https://mayflowerluxuryhomes.com', ratio: 2.24, size: 1.12 } ],
    script: "In August I started working with Mayflower Luxury Homes, a custom home builder, as their AI and operations consultant. I've built a tool that reads a set of house plans and turns them into a spec workbook for our estimators, and another one called Keystone that lets the team see what's going on across the company day to day. I love that I get to turn ideas into tools people use every day.",
    audio: '',
    photo: '',
    alt: 'Cover for Mayflower, August 2026: a white blueprint floor plan on cobalt, with rooms labeled Takeoff and Keystone after the tools Nate built.',
  },
  {
    id: 'thirty', side: 'B', track: 2, cat: 'NH-2026-06', theme: 'teal',
    month: 'ALL YEAR', when: 'All year',
    title: 'Thirty Builds',
    line: '30 projects on my portfolio, from GolfLive and Rullo to Cougar Vault.',
    why: 'AI let me turn ideas into products people can actually use.',
    numbers: [ { value: '30', label: 'projects on the portfolio' } ],
    marks: [
      { name: 'Rullo', src: 'assets/logos/rullo.svg', href: 'https://rullo.vercel.app', ratio: 1 },
      { name: 'GolfLive', src: 'assets/logos/golflive.png', href: 'https://golfliveutah.app', ratio: 1 },
      { name: 'Cougar Vault', src: 'assets/logos/cougar-vault.svg', href: 'https://natehansen10.github.io/cougar-vault/', ratio: 1 },
    ],
    script: "I now have thirty projects on my portfolio. A few of my favorites: GolfLive, which keeps score for a round of golf in real time. Rullo, which gives you free indoor bike rides right in your browser. And Cougar Vault, which is BYU basketball from 1995 to 2026 on one page. AI has let me take ideas and turn them into things people can actually use.",
    audio: '',
    photo: '',
    alt: 'Cover for Thirty Builds: a five by six grid of thirty small records on deep teal, one for each project on the portfolio.',
  },
  {
    id: 'montana', side: 'B', track: 3, cat: 'NH-2027-07', theme: 'brown',
    month: 'NEXT', when: 'August 15, 2027',
    title: 'Montana 140.6',
    line: 'Training for my first full Ironman: Ironman Montana, August 15, 2027.',
    why: 'The one record that is not finished yet.',
    numbers: [ { value: '2.4', label: 'mile swim' }, { value: '112', label: 'mile bike' }, { value: '26.2', label: 'mile run' } ],
    countdown: '2027-08-15',
    unpressed: true,
    marks: [ { name: 'IRONMAN', src: 'assets/logos/ironman.svg', href: '', ratio: 4.012, thirdParty: true } ],
    script: "This last one hasn't happened yet. I'm training for my first full Ironman, Ironman Montana, on August 15th, 2027. That's a 2.4 mile swim, 112 miles on the bike, and a full marathon. Check back next year and I'll tell you how it went.",
    audio: '',
    photo: '',
    alt: 'Unfinished cover for Montana 140.6, race day August 15, 2027: plain kraft paper with a single mountain contour line and a coming-soon sticker.',
  },
];

/* No longer shown since the numbers carousel: the home page reads data/numbers.js. Kept for reference. */
export const NUMBERS = [
  { value: 30, decimals: 0, label: 'Builds', note: 'Projects on the portfolio', ref: 6 },
  { value: 70.3, decimals: 1, label: 'Miles raced', note: 'Ironman 70.3 Boulder', ref: 3 },
  { value: 230, decimals: 0, label: 'Reviews at 5.0', note: 'Lyds Skin Bar on Google', ref: 2 },
  { value: 1, decimals: 0, label: 'Business sold', note: 'May 2026', ref: 2 },
  { value: 140.6, decimals: 1, label: 'Miles to go', note: 'Ironman Montana, 2027', ref: 7 },
];

export const COMING = [
  { id: 'montana27', title: 'Montana 140.6', date: 'Aug 15, 2027', sticker: 'Aug 15', note: 'First full Ironman', theme: 'brown' },
  { id: 'grad27', title: 'Graduation', date: 'April 2027', sticker: 'Apr 27', note: 'Master of Accountancy, BYU', theme: 'cobalt' },
  { id: 'la27', title: 'EY Los Angeles', date: 'After graduation', sticker: '2027', note: 'Full time, Assurance', theme: 'gold' },
];

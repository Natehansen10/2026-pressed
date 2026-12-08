/*
  2026, PRESSED.  Content file. Everything a visitor reads lives here.

  HOW TO EDIT WORDING
  - Change any string between quotes. Keep the quotes. Save, refresh, done.
  - `line` is the factual sentence. `why` is the pull quote in your own voice.
  - `numbers` are the big figures in the liner notes. Each one is { value, label }.
    Only put real numbers here.
  - Avoid em dashes and emoji, they break the house style.
  - The <noscript> block at the bottom of index.html repeats these seven moments as
    plain text for browsers without JavaScript. If you change a line here, change it there too.

  HOW TO ADD A REAL PHOTO TO A RECORD (optional)
  1. Put a square-ish JPG in assets/, for example assets/boulder.jpg (keep it under 200KB, 1200px is plenty).
  2. Set that record's photo field:   photo: 'assets/boulder.jpg',
     (relative path, no leading slash, so it works on GitHub Pages).
  3. The sleeve prints the photo as a duotone in the record's color under the type,
     and the record takeover shows it as a print beside the liner notes.
  Leave photo: '' to keep the pure typographic sleeve.

  MARKS (the small "Featuring" logos under the numbers, and in the tracklist rows)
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
  - Nothing here ever goes on a sleeve. Sleeves stay typographic.

  NARRATION (optional voice for each record)
  - script is what you say. It is always shown as the "Read along" transcript.
  - audio is the file, for example 'assets/audio/boulder.mp3'. Leave '' for no voice.
    Drop the MP3s in assets/audio/ with these names and set the paths; nothing else changes.
    With audio, Play reads the record aloud and the disc spins for exactly as long as it plays,
    and Play the year moves on when each narration ends. Without audio, records play on a timer.
  - SITE.intro is the short welcome read on the title card before track one of Play the year.

  THEMES
  - Each record points at one of the seven theme keys below. Colors come from the
    acquired.fm theme ramps: light (100), dark (1000), accent 400/500/600, and the sleeve cover color.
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
    eyebrow: 'Liner notes',
    headline: 'Every year has a story.',
    body: [
      "I'm Nate Hansen, a Master of Accountancy student at BYU graduating in April 2027. Before that I played basketball at BYU in 2021 and 2022.",
      'This year my wife Lydia and I sold the business we started, I crossed a finish line in Boulder, spent a summer at EY, and put thirty projects on my portfolio.',
      'So I pressed it: seven tracks, two sides, and one record still waiting at the plant.',
    ],
  },
  intro: {
    script: 'This is my 2026, pressed as a record collection. Seven moments, two sides. Tap a sleeve and I will tell you what happened and why it made the record. When you are done, press one of your own and leave it in the crate.',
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
    script: "Track one. March. My family runs a March Madness draft pool every year, and this year I built us a live scoreboard for it. It was a small thing. But it was the first thing I built this year that my whole family actually used, and watching them check it during games is a big part of why I kept building all year.",
    audio: '',
    photo: '',
    alt: "Sleeve for The Family Bracket, March 2026: a tournament bracket tree in fine lines, for the live scoreboard Nate built for his family's draft pool.",
  },
  {
    id: 'sold', side: 'A', track: 2, cat: 'NH-2026-02', theme: 'coral',
    month: 'MAY', when: 'May 2026',
    title: 'Sold',
    line: 'Lyds Skin Bar, the skin care business my wife Lydia and I co-founded in August 2022, sold in May 2026.',
    why: 'We built it from nothing. My favorite part was watching our work turn into something that made other people\u2019s lives better.',
    numbers: [ { value: '5.0', label: 'Google rating' }, { value: '230', label: 'Google reviews' }, { value: '2022 to 2026', label: 'Aug to May', small: true } ],
    marks: [ { name: 'Lyds Skin Bar', src: 'assets/logos/lyds.png', href: 'https://lydsskinbar.com', ratio: 3.5 } ],
    script: "Track two. May. Two months after Lydia and I got married in 2022, we started Lyds Skin Bar together. We built it from nothing. Four years later it had a five star rating across two hundred and thirty Google reviews, and in May we sold it. My favorite part was never the sale. It was watching our work turn into something that made other people's lives better.",
    audio: '',
    photo: '',
    alt: 'Sleeve for Sold, May 2026: a cream rubber stamp reading SOLD and a small price tag noting 5.0 stars across 230 reviews, for Lyds Skin Bar.',
  },
  {
    id: 'boulder', side: 'A', track: 3, cat: 'NH-2026-03', theme: 'sage',
    month: 'JUN', when: 'June 2026',
    title: '70.3',
    line: 'Finished Ironman 70.3 Boulder.',
    why: 'Basketball was my creative outlet for most of my life. This was the first finish line since that chapter ended.',
    numbers: [ { value: '1.2', label: 'mile swim' }, { value: '56', label: 'mile bike' }, { value: '13.1', label: 'mile run' }, { value: '70.3', label: 'miles total' } ],
    marks: [ { name: 'IRONMAN 70.3', src: 'assets/logos/ironman.svg', href: '', ratio: 4.012, thirdParty: true, tag: '70.3' } ],
    script: "Track three. June. For most of my life, basketball was where my creative energy went. I played at Timpview, and then at BYU. When that chapter ended I needed a new finish line. In June I found one in Boulder: a one point two mile swim, fifty six miles on the bike, and a half marathon. Seventy point three miles.",
    audio: '',
    photo: '',
    alt: 'Sleeve for 70.3, June 2026: three bars drawn to scale for a 1.2 mile swim, 56 mile bike and 13.1 mile run at Ironman 70.3 Boulder.',
  },
  {
    id: 'ey', side: 'A', track: 4, cat: 'NH-2026-04', theme: 'gold',
    month: 'JUN to AUG', when: 'June to August 2026',
    title: 'Summer at EY',
    line: 'Assurance intern at EY in Salt Lake City. I start full time with EY in Los Angeles after I graduate.',
    why: 'Three months that turned into the job waiting for me after graduation.',
    numbers: [ { value: '3', label: 'months in Salt Lake City' } ],
    marks: [ { name: 'EY', src: 'assets/logos/ey.svg', href: '', ratio: 0.99, thirdParty: true } ],
    script: "Track four. Summer. I spent June through August as an assurance intern at EY in Salt Lake City. Three months of learning how a big firm actually works. It turned into the job waiting for me after graduation: I start full time with EY in Los Angeles once I finish my master's in April.",
    audio: '',
    photo: '',
    alt: 'Sleeve for Summer at EY, June to August 2026: ledger paper with ruled lines and red audit tick marks beside June, July and August.',
  },
  {
    id: 'mayflower', side: 'B', track: 1, cat: 'NH-2026-05', theme: 'cobalt',
    month: 'AUG', when: 'August 2026',
    title: 'Mayflower',
    line: 'Joined Mayflower Luxury Homes as AI and Operations Consultant, building tools like Construction Plan Takeoff and Mayflower Keystone for a custom home builder.',
    why: 'I get to turn ideas into tools a team uses every day.',
    numbers: [],
    marks: [ { name: 'Mayflower Luxury Homes', src: 'assets/logos/mayflower.png', href: 'https://mayflowerluxuryhomes.com', ratio: 2.24, size: 1.12 } ],
    script: "Side B, track one. August. I joined Mayflower Luxury Homes, a custom home builder, as their AI and operations consultant. I built a tool that reads a house plan and turns it into a spec workbook for the estimators, and Keystone, a hub that shows the team what is happening every day, week and month. I get to turn ideas into tools a team uses every day.",
    audio: '',
    photo: '',
    alt: 'Sleeve for Mayflower, August 2026: a white blueprint floor plan on cobalt, with rooms labeled Takeoff and Keystone after the tools Nate built.',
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
    script: "Side B, track two. All year. There are thirty projects on my portfolio now. GolfLive keeps score for a real round of golf with friends. Rullo gives you free indoor rides right in your browser. Cougar Vault puts three decades of BYU basketball on one page. AI let me turn ideas into products people can actually use, and I could not stop.",
    audio: '',
    photo: '',
    alt: 'Sleeve for Thirty Builds: a five by six grid of thirty small records on deep teal, one for each project on the portfolio.',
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
    script: "Side B, track three. This one is not pressed yet. I am training for my first full Ironman: Ironman Montana, August fifteenth, 2027. Two point four miles in the water, one hundred and twelve on the bike, and a full marathon. Ask me next year how this record sounds.",
    audio: '',
    photo: '',
    alt: 'Unpressed sleeve for Montana 140.6, race day August 15, 2027: plain kraft paper with a single mountain contour line and a pre-order sticker.',
  },
];

export const NUMBERS = [
  { value: 30, decimals: 0, label: 'Builds', note: 'Projects on the portfolio', ref: 'B2' },
  { value: 70.3, decimals: 1, label: 'Miles raced', note: 'Ironman 70.3 Boulder', ref: 'A3' },
  { value: 230, decimals: 0, label: 'Reviews at 5.0', note: 'Lyds Skin Bar on Google', ref: 'A2' },
  { value: 1, decimals: 0, label: 'Business sold', note: 'May 2026', ref: 'A2' },
  { value: 140.6, decimals: 1, label: 'Miles to go', note: 'Ironman Montana, 2027', ref: 'B3' },
];

export const COMING = [
  { id: 'montana27', title: 'Montana 140.6', date: 'Aug 15, 2027', sticker: 'Aug 15', note: 'First full Ironman', theme: 'brown' },
  { id: 'grad27', title: 'Graduation', date: 'April 2027', sticker: 'Apr 27', note: 'Master of Accountancy, BYU', theme: 'cobalt' },
  { id: 'la27', title: 'EY Los Angeles', date: 'After graduation', sticker: '2027', note: 'Full time, Assurance', theme: 'gold' },
];

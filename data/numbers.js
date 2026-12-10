/*
  BY THE NUMBERS
  The cards in the "By the numbers" carousel on the home page, and the page each one opens
  (number.html?n=<id>). Cards show in the order of this list.

  Every entry:
    id          short and unique, used in the page address: number.html?n=prs
    value       the number itself, e.g. 335 or 70.3.
                null means "not filled in yet": the entry is hidden everywhere
                (no card, no page, no link, no gap). Only put real numbers here.
    display     optional. How the number is printed when it should not be printed as-is,
                e.g. "1.2B" for 1200000000. Leave it out to print value with commas.
    unit        optional. "mi" prints as miles. Anything else prints as written.
    label       one line, says what the number counts: "Pull requests merged"
    source      where the number comes from, e.g. "GitHub". "" to leave it off.
    asOf        when it was counted, e.g. "Dec 8, 2026". "" to leave it off.
    theme       one of: orange, coral, sage, gold, cobalt, teal, brown
    story       paragraphs for the number's page, in my own words. [] for none.
    series      optional chart on the number's page, bars by month:
                  { label: 'Pull requests by month', points: [{ k: 'Jan', v: 12 }, { k: 'Feb', v: 30 }] }
                null for no chart.
    highlights  optional small figures on the number's page: [{ value: '113', label: 'in public repos' }]
    related     record ids from data/moments.js that this number goes with:
                bracket, sold, boulder, ey, mayflower, thirty, montana
    mark        optional. A faint drawing behind the card's figure, in the card's color.
                Drawn in js/watermarks.js. Available: heart, wave, merge, flight, rings,
                moon, stack, sticker, stars, route, wheel, swim, book, mic, race-done, race-next.
    photos      optional. Photos for the number's page, shown under the story: the first one large,
                the rest as thumbnails that swap in. Files go in assets/numbers/.
                  photos: [{ src: 'assets/numbers/heart-1.jpg', alt: 'What is in the photo', caption: '' }]
                alt is for screen readers; caption is an optional line under the photo.
                For a single photo you can instead set photo / photoAlt / photoCaption.
                Empty leaves it off (no empty box).
    href        optional. Send the card somewhere else instead of the number's page,
                e.g. 'listening.html' (only used once data/listening.js has something in it).

  Anything left empty is simply left off the page. The page still looks finished.
*/

/* Baby news. Set to false to hide both the "Baby Hansen" cover in "Coming in 2027" and the baby number. */
export const SHOW_BABY = true;

export const NUMBERS = [
  {
    id: 'heart', value: 1, unit: '', label: 'New heart for my dad',
    source: '', asOf: '2026', theme: 'coral', mark: 'heart', photo: '', photoAlt: '',
    story: ["My dad had a heart transplant this year. Of everything on this page, it is the number that matters most to me."],
    series: null, highlights: [], related: [],
  },
  {
    id: 'tokens', value: 7300000000, display: '7.3B', unit: '', label: 'Claude Code tokens',
    source: 'Claude Code /stats', asOf: 'Dec 8, 2026', theme: 'orange', mark: 'wave', photo: '', photoAlt: '',
    story: ["I opened Claude Code for the first time on May 14. Since then it has processed about 7.3 billion tokens for me. Most of that is Claude re-reading the project it is working on, which is how it keeps track of a codebase between steps."],
    series: null,
    highlights: [{ value: '28.1M', label: 'tokens Claude wrote' }, { value: '79', label: 'sessions' }, { value: '76', label: 'days I used it' }],
    related: ['thirty', 'mayflower'],
  },
  {
    id: 'prs', value: 337, unit: '', label: 'Pull requests merged',
    source: 'GitHub', asOf: 'Dec 8, 2026', theme: 'cobalt', mark: 'merge', photo: '', photoAlt: '',
    story: ["Almost everything I shipped this year went through a pull request, from Mayflower's internal tools to my own apps."],
    series: { label: 'Merged by month', points: [{"k":"Jan","v":0},{"k":"Feb","v":0},{"k":"Mar","v":0},{"k":"Apr","v":0},{"k":"May","v":0},{"k":"Jun","v":3},{"k":"Jul","v":1},{"k":"Aug","v":3},{"k":"Sep","v":0},{"k":"Oct","v":137},{"k":"Nov","v":91},{"k":"Dec","v":102}] },
    highlights: [{ value: '113', label: 'in public repos' }, { value: '137', label: 'in October, my biggest month' }],
    related: ['thirty', 'mayflower'],
  },
  {
    id: 'run', value: 530.7, unit: 'mi', label: 'Miles run',
    source: 'Strava', asOf: 'Jan 1 to Dec 7', theme: 'sage', mark: 'route', photo: '', photoAlt: '',
    story: ['530.7 miles over 115 runs, from January 1 through December 7. Training for Boulder in June, and now for Montana.'],
    series: null,
    highlights: [{ value: '115', label: 'runs' }, { value: '4.6', label: 'miles per run, on average' }],
    related: ['boulder', 'montana'],
  },
  {
    id: 'bike', value: 1128.9, unit: 'mi', label: 'Miles biked',
    source: 'Strava', asOf: 'Jan 1 to Dec 7', theme: 'sage', mark: 'wheel', photo: '', photoAlt: '',
    story: ['1,128.9 miles over 70 rides, from January 1 through December 7. Outside, on Zwift and on the Peloton.'],
    series: null,
    highlights: [{ value: '70', label: 'rides' }, { value: '16.1', label: 'miles per ride, on average' }],
    related: ['boulder', 'montana'],
  },
  {
    id: 'swim', value: 22, unit: 'mi', label: 'Miles swum',
    source: 'Strava', asOf: 'Jan 1 to Dec 7', theme: 'sage', mark: 'swim', photo: '', photoAlt: '',
    story: ['22 miles over 24 swims, from January 1 through December 7. That is 38,648 yards.'],
    series: null,
    highlights: [{ value: '24', label: 'swims' }, { value: '38,648', label: 'yards' }],
    related: ['boulder', 'montana'],
  },
  {
    id: 'flights', value: 10, unit: '', label: 'Southwest flights',
    source: 'Southwest confirmation emails', asOf: 'Dec 8, 2026', theme: 'gold', mark: 'flight', photo: '', photoAlt: '',
    story: ["Four trips this year: New York in May, Spokane in June, Long Beach in September and San Diego in November."],
    series: null,
    highlights: [{ value: '4', label: 'trips' }, { value: '4', label: 'flights to New York and back' }],
    related: [],
  },
  {
    id: 'weddings', value: 2, unit: '', label: 'Family weddings',
    source: '', asOf: '', theme: 'coral', mark: 'rings',
    photos: [
      { src: 'assets/numbers/weddings-1.jpg', alt: 'Lydia and me outside the temple on a wedding day' },
      { src: 'assets/numbers/weddings-2.jpg', alt: 'Lydia and me dressed up for a wedding' },
      { src: 'assets/numbers/weddings-3.jpg', alt: 'Lydia and me on a cliff above the ocean' },
    ],
    story: ["My sister got married this year, and so did Lydia's brother."],
    series: null, highlights: [], related: [],
  },
  {
    // shown only while SHOW_BABY is true
    id: 'baby', value: 1, unit: '', label: 'Baby on the way',
    source: '', asOf: 'due May 2027', theme: 'gold', mark: 'moon', photo: '', photoAlt: '',
    story: ['Lydia and I are expecting our first in May.'],
    series: null, highlights: [], related: [],
  },
  {
    id: 'books', value: null, unit: '', label: 'Books listened to',
    source: 'Libby', asOf: '', theme: 'brown', mark: 'book', photo: '', photoAlt: '',
    story: [], series: null, highlights: [], related: [], href: 'listening.html',
  },
  {
    id: 'podcasts', value: null, unit: '', label: 'Podcast episodes',
    source: 'Apple Podcasts', asOf: '', theme: 'brown', mark: 'mic', photo: '', photoAlt: '',
    story: [], series: null, highlights: [], related: [], href: 'listening.html',
  },
  {
    id: 'builds', value: 30, unit: '', label: 'Projects on my portfolio',
    source: 'My portfolio', asOf: '', theme: 'teal', mark: 'stack', photo: '', photoAlt: '',
    story: ['30 projects on my portfolio, from GolfLive and Rullo to Cougar Vault.', 'AI let me turn ideas into products people can actually use.'],
    series: null, highlights: [], related: ['thirty'],
  },
  {
    id: 'miles703', value: 70.3, unit: 'mi', label: 'Raced in one day',
    source: 'Ironman 70.3 Boulder', asOf: 'Jun 2026', theme: 'sage', mark: 'race-done',
    photos: [
      { src: 'assets/numbers/miles703-1.jpg', alt: 'Crossing the finish line at Ironman 70.3 Boulder' },
      { src: 'assets/numbers/miles703-2.jpg', alt: 'The crowd at the swim start' },
      { src: 'assets/numbers/miles703-3.jpg', alt: 'Running down the finish chute' },
      { src: 'assets/numbers/miles703-4.jpg', alt: 'Out on the run course' },
      { src: 'assets/numbers/miles703-5.jpg', alt: 'Lying in the grass after the finish' },
    ],
    story: ['Finished Ironman 70.3 Boulder. 1.2 mile swim, 56 mile bike, 13.1 mile run.'],
    series: null,
    highlights: [{ value: '1.2', label: 'mile swim' }, { value: '56', label: 'mile bike' }, { value: '13.1', label: 'mile run' }],
    related: ['boulder'],
  },
  {
    id: 'sold', value: 1, unit: '', label: 'Business sold',
    source: '', asOf: 'May 2026', theme: 'coral', mark: 'sticker',
    photos: [
      { src: 'assets/numbers/sold-1.jpg', alt: 'Lydia and me by the Lyds Skin Bar sign' },
    ],
    story: ['Lyds Skin Bar, the skin care business my wife Lydia and I co-founded in August 2022, sold in May 2026.'],
    series: null, highlights: [], related: ['sold'],
  },
  {
    id: 'reviews', value: 230, unit: '', label: 'Reviews at 5.0',
    source: 'Lyds Skin Bar on Google', asOf: 'May 2026', theme: 'coral', mark: 'stars',
    photos: [
      { src: 'assets/numbers/reviews-1.jpg', alt: 'A treatment room at Lyds Skin Bar' },
    ],
    story: [],
    series: null,
    highlights: [{ value: '5.0', label: 'Google rating' }],
    related: ['sold'],
  },
  {
    id: 'togo', value: 140.6, unit: 'mi', label: 'Miles to go',
    source: 'Ironman Montana', asOf: 'Race day Aug 15, 2027', theme: 'brown', mark: 'race-next', photo: '', photoAlt: '',
    story: ['Training for my first full Ironman: Ironman Montana, August 15, 2027.'],
    series: null,
    highlights: [{ value: '2.4', label: 'mile swim' }, { value: '112', label: 'mile bike' }, { value: '26.2', label: 'mile run' }],
    related: ['montana'],
  },
];

/* The "Coming in 2027" cover for the baby. Shown only while SHOW_BABY is true. */
export const BABY_COMING = { id: 'baby27', title: 'Baby Hansen', date: 'May 2027', note: 'Our first', theme: 'gold' };

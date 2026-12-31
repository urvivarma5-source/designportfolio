// ---------------------------------------------------------------------------
// ALL COPY FOR "MAKING A SENSOR STATION NAVIGABLE" (SMARTER, part 1 of 3).
// Layout is in SmarterNavPage.jsx; nothing below is styling. See DESIGN.md
// §4.13 and §11e.
//
// VOICE: the Guide case studies' (§11c), not a spec sheet's. First person,
// active, and it tells the reader where they are before it tells them what was
// decided. Concretely:
//
//   - Say what SMARTER is and who uses it before naming its parts.
//   - "I" and "we", not the passive voice.
//   - Emphasis lives in the data as { em } runs, exactly as guide1.js does it,
//     and rich.jsx turns them into markup. Bold italic in running prose, bold
//     inside a card.
//
// EVERY NOUN IS INTRODUCED BEFORE IT IS USED. Urvi, 2026-12-30: the copy was
// full of terms a reader had never been given. "Tree Key", "platform", "path
// line" and "the objection the review raised" all appeared once, cold, with
// nothing to attach them to. A term now either earns a sentence that defines
// it or does not appear. Specifically:
//
//   - The Tree Key is named in §02 as part of the old card, which is the only
//     place it has any context. It is not referred to again.
//   - The levels are station, module and sensor throughout. "Platform" was the
//     category word printed in one screenshot row and is gone from the prose.
//   - "The path" is defined where §03 first shows one.
//   - The dropdown's failure and the objection to the collapsed control are
//     the same objection, and §05 now says so in both places.
//
// SHAPE: eight sections, not the eleven the library runs. Urvi, 2026-12-30:
// "it doesnt have to follow the exact format that we have for everything
// else." The split and what a click does were one idea in two sections, and
// so were the row spec and the interaction table; each pair is now one
// section. See DESIGN.md §11 for what came out.
//
// NOTHING IS INVENTED. No outcome figures, because none exist YET. Urvi,
// 2026-12-30, correcting this file: the navigator is built into the pilot of
// the product, feedback sessions were run inside the team as the design came
// together, and summative testing follows in February 2027. So the page may
// say it was tested with the team and that it is in the pilot. It may NOT
// claim a result, and it must NOT say it has never met a researcher, which
// is what §08 said until that correction. `stats` counts the work, not its
// effect, and the work card carries no `metrics` key.
//
// "STATION" IS URVI'S OWN WORD. Urvi, 2026-12-30: "the station is called
// that- only because i have called it that." The thing is an instrument that
// holds other instruments, which hold the sensors. No term existed for it in
// the project. §01 says so, and must keep saying so: presenting it as domain
// vocabulary takes away a piece of the design work.
//
// WHY THE LEVELS MATTER: researchers need the metadata of any component so
// they can harmonise their data with other people's and synthesise across
// studies. That is the use case, not browsing convenience.
//
// PLAIN LANGUAGE. Urvi, 2026-12-30: "what is folding is housekeeping? why do
// you write like this? just be clear nothing fancy." A sentence that needs a
// metaphor to carry a mechanism is a sentence that has not said the
// mechanism. Say what the thing does.
//
// `metas` is filled from Urvi's own account (2026-09-25): lead product
// designer, plus some of the PM work on the SMARTER product side, and a team
// of seven over four months. It is not guessable from the repo, so do not
// "correct" it against anything else.
// ---------------------------------------------------------------------------

export const smarterNav = {
  slug: 'smarter-station-navigator',

  hero: {
    title: 'Making a Sensor Station Navigable',
    sub: [
      'A sensor detail page built for ',
      { em: 'one instrument' },
      ' had to hold stations, modules and the sensors inside them.',
    ],
  },

  stats: [
    { icon: 'states', v: '3', k: 'Levels of hierarchy' },
    { icon: 'problem', v: '7', k: 'Problems in the first pass' },
    { icon: 'keyboard', v: '9', k: 'Interaction rules specified' },
    { icon: 'shipped', v: '2', k: 'Clickable prototypes' },
  ],

  metas: [
    { icon: 'role', title: 'My Role', v: ['Lead Product Designer,\n', { em: 'plus some of the PM work' }] },
    { icon: 'context', title: 'Team', v: 'Seven of us: two PIs, a PM,\nthree engineers, and me' },
    { icon: 'clock', title: 'Duration', v: '4 months' },
    { icon: 'gears', title: 'Methods', v: 'Heuristic review, component spec, prototyping' },
  ],

  // -------------------------------------------------------------------------
  challenge: {
    label: '01. The Challenge',
    tocIcon: 'search',
    title: 'I built it for one sensor, then it had to hold a station',
    lede: [
      'The SMARTER project website is a catalogue of environmental sensors. A researcher planning a study browses it to choose what to measure with, and the sensor detail page is where they decide. I designed that page.',
      [
        'I drew it around ',
        { em: 'one instrument' },
        ': a header, a row of tabs, one column of specifications. Then came a use case I had not designed for.',
      ],
      'Some entries in the catalogue are not one instrument. They are an instrument holding other instruments, and each of those holds its own sensors. Three levels, and every level has metadata of its own. Nothing in the project had a word for that, so I called it a station. That is the only reason it is called one.',
      'The metadata is why the levels matter. To combine their readings with another team’s, a researcher has to know which component produced each number and how that component was set up. Without it the two sets of data cannot be harmonised, and the synthesis does not hold. So all three levels have to be reachable, and the page had one column and nowhere to put two of them.',
    ],
    flowLabel: 'The three levels the page had to carry',
    flow: ['EnviroStation Pro 5000', 'AQ-Module 300', 'PMS7003'],
  },

  // -------------------------------------------------------------------------
  first: {
    label: '02. What Went Wrong First',
    tocIcon: 'cross',
    title: 'It showed you the structure, but never what a click would do',
    lede: [
      [
        'My first pass was a card called Instrument Tree, styled to match the page beside it. Walking a colleague through it, he hesitated over ',
        { em: 'which rows he was allowed to click' },
        '. These are the notes I took.',
      ],
    ],
    // Seven, matching the seven pins on the sheet below. The naming note used
    // to live in the caption alone, which left the cards saying six and the
    // figure saying seven.
    problems: [
      { t: 'Three fills, no meanings', d: 'Grey, pale grey and navy, and nothing said what any meant. It needed a legend, the Tree Key, to explain its own colours.' },
      { t: 'Two things claiming “you are here”', d: 'The selected row copied the tab pill above it, so both claimed to say where you were.' },
      { t: 'Indented pills that read as buttons', d: 'Pills of different widths, stacked. Twelve pixels of indent from station to module, too little to read as a level.' },
      { t: 'One column doing three jobs', d: 'A level, a category and a manufacturer shared one column, with nothing to say which was which.' },
      { t: 'No way to fold anything', d: 'Modules held sensors with no way to collapse them. On a big station that is a long list.' },
      { t: 'No idea what was clickable', d: 'Filled rows read as buttons, sensor rows as plain text. What you most wanted to click looked least clickable.' },
      { t: 'A name borrowed from the database', d: '“Instrument tree” is what the database calls the table. It tells a researcher nothing, so the replacement is not called one.' },
    ],
    img: 'before',
    alt: 'The Instrument Tree card, with seven numbered pins on dotted leaders, each pointing at the row the matching note above is about.',
    cap: 'Every number points at the row its card above describes.',
  },

  // -------------------------------------------------------------------------
  rule: {
    label: '03. Design Strategy',
    tocIcon: 'strategies',
    title: 'Giving the two controls different jobs',
    lede: [
      [
        'All seven came back to one thing: ',
        { em: 'the navigator and the tabs were both telling you where you were' },
        ', and a reader had to pick which to believe.',
      ],
      'So I gave them different jobs. The Station Navigator picks the subject: the station, a module or a sensor. The tabs pick the aspect: specifications, deployment, data, network. The selected row stopped looking like the tab above it and took a tint, a bar down its left edge and bolder text.',
    ],
    // The model the whole redesign rests on, drawn rather than argued. The
    // lede above states the split; this shows why it is a split and not a
    // preference. Rendered by <Axes> in smarterDiagrams.jsx.
    axes: {
      label: 'The model underneath',
      tabs: {
        who: 'The tabs',
        opts: ['Technical Specifications', 'Deployment', 'Data', 'Network'],
        q: ['pick the ', { em: 'aspect' }, ', which facts you want'],
      },
      nav: {
        who: 'The Station Navigator',
        stepped: true,
        opts: ['EnviroStation Pro 5000', 'AQ-Module 300', 'PMS7003'],
        q: ['picks the ', { em: 'subject' }, ', whose facts they are'],
      },
      out: [
        'A view is one from each. ',
        { em: 'PMS7003, Technical Specifications' },
        ' takes both, and neither control can name it alone. Once each one had its own question, there was nothing left for them to compete over.',
      ],
    },
    pullLabel: 'The rule I held it to',
    pull: '“Selection is a bar and a weight change as well as a tint, and levels are carried by icon shape. Both survive greyscale, so neither depends on anyone seeing colour.”',
    img: 'after',
    alt: 'The Station Navigator card, with the same seven numbers on dotted leaders, each pointing at the row where that problem is answered.',
    cap: 'The same seven numbers, answered. Each points at the row that answers it.',
    // The second half of the same idea. It was §04 until 2026-12-30; a split
    // you cannot see is not a split, so the demonstration belongs with it.
    stepsLede: [
      'The split only works if you can see it, so the two say the same words: whatever you click is named again at the top of the panel. Above that name sits the path, the list of parents it sits under. Folding a row ',
      { em: 'never changes your selection' },
      '.',
    ],
    steps: [
      { t: 'Pick the station', d: 'The specifications the whole station shares, and no path, because nothing sits above the station.' },
      { t: 'Pick a module', d: 'It unfolds, and the panel header takes its name, so you see the swap happen.' },
      { t: 'Pick a sensor', d: 'The path grows a third name. Fold its parent and that parent keeps a dot, so you can see where your selection went.' },
    ],
    img2: 'click-does',
    alt2: 'Three states side by side, station selected then module selected then sensor selected with MetStation folded, each with the panel header it produces underneath.',
    cap2: 'Three selections and the header each produces. The dashed line follows one name from the row you clicked to the top of the panel.',
  },

  // -------------------------------------------------------------------------
  states: {
    label: '04. The Component',
    tocIcon: 'rule',
    title: 'One row, six states, nine rules',
    lede: [
      'The old card had rows of four different widths, so you had to guess what was clickable. Every row is now identical: same height, same hover, same hit area at every depth.',
      'A row’s level shows in where it sits, not in how it is filled.',
    ],
    // A redline list, not a bar chart. These are specification values, not
    // magnitudes worth comparing against each other.
    specs: [
      { k: 'Row height', v: '48 px', note: 'Identical at all three levels' },
      { k: 'Indent step', v: '20 px', note: 'Text starts at +42' },
      { k: 'Selection bar', v: '3 × 28', note: 'Carries selection without colour' },
      { k: 'Chevron slot', v: '16 px', note: 'Held even on rows that cannot fold' },
    ],
    note: 'Hover is #F3F4F6, already in the system. Focus is a 2 px navy ring, so anyone using arrow keys can see where they are.',
    img: 'row-states',
    alt: 'The six row states: default, hover, selected, keyboard focus, folded, and folded while holding the selection.',
    cap: 'Six states on one row. The measurements above are its redlines, set as text so they stay legible at any width.',
    // Was §06. The states sheet and the rules table are the same handover.
    keymapLede:
      'Everything above is a picture of the component. This is the table I handed the developer. It follows the WAI-ARIA tree view pattern, so the keyboard does what people expect.',
    // Grouped by what you are touching, and the trigger is drawn as a key
    // rather than set as bold text. The same nine rules read as a wall in a
    // two-column table: an arrow key is a shape people recognise faster than
    // the word "Right". See DESIGN.md §4.13.
    keymap: [
      {
        icon: 'hierarchy',
        label: 'With a pointer',
        rows: [
          { keys: ['Click a row'], d: 'Selects it. If it has children, it unfolds too.' },
          { keys: ['Click a chevron'], d: 'Folds or unfolds, and nothing else. Your selection stays put.' },
        ],
      },
      {
        icon: 'keyboard',
        label: 'From the keyboard',
        rows: [
          { keys: ['↑', '↓'], d: 'Move focus between the rows you can currently see.' },
          { keys: ['→'], d: 'Unfolds a parent, or steps into its first child.' },
          { keys: ['←'], d: 'Folds a parent, or steps back out to it.' },
          { keys: ['Enter', 'Space'], d: 'Selects whatever has focus.' },
        ],
      },
      {
        icon: 'states',
        label: 'What survives',
        // Conditions rather than keystrokes, so these draw as flat chips.
        kind: 'state',
        rows: [
          { keys: ['Fold a parent you are inside'], d: ['The selection survives. The parent turns navy and grows a dot, so you can see ', { em: 'where you left it' }, '.'] },
          { keys: ['Reload', 'Share the link', 'Back'], d: 'All three keep your place, because the selection lives in the URL.' },
          { keys: ['Under 1024 px'], d: 'The navigator collapses into a “Showing” dropdown above the panel.' },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  scope: {
    label: '05. Scope',
    tocIcon: 'priority',
    title: 'Scoping the navigator to the tab that needs it',
    lede: [
      'Technical Specifications change from one sensor to the next. Deployment, Data and Network describe the whole instrument and stay put whichever sensor you pick.',
      'So on three of the four tabs the navigator has nothing to control, and it gets out of the way.',
    ],
    // The same model filled in, and the scoping decision falls out of it: the
    // three constant columns are one cell each, so the table says structurally
    // what the lede says in words. Rendered by <Matrix>.
    matrix: {
      label: 'Which tab the subject actually changes',
      cols: ['Technical Specifications', 'Deployment', 'Data', 'Network'],
      rows: [
        { r: 'EnviroStation Pro 5000', v: 'Housing, power draw, and the two modules it holds' },
        { r: 'AQ-Module 300', v: 'Air quality, duty cycle, and the two sensors it holds' },
        { r: 'PMS7003', v: 'PM2.5 and PM10, range, accuracy, maker' },
      ],
      same: 'The same whichever subject you pick. All three describe the whole instrument.',
      note: [
        'One column changes as you move down, and three do not. Taking the navigator off those three tabs was ',
        { em: 'not a preference' },
        '. There is nothing on them for it to change.',
      ],
    },
    moves: [
      {
        t: 'Scope it to the tab that needs it',
        sub: 'It collapses at Deployment',
        label: 'What it does',
        body: ['It appears on Technical Specifications and folds away as you scroll into Deployment, where nothing is left for it to change. The cards narrow ', { em: 'only inside that tab' }, '.'],
      },
      {
        t: 'A dropdown, and why it lost',
        sub: 'It hid the structure',
        label: 'What I tried first',
        body: 'My first answer was a dropdown that jumped you to a section. Review killed it on one objection: a control that is there to explain the structure should not be the thing hiding it.',
      },
    ],
    img: 'scope-dropdown',
    alt: 'The navigator collapsed into a single “Showing specs for” control above the technical specifications panel, open to show the tree inside it.',
    cap: 'The navigator as one control.',
    // Numbered to the pins in tools/smarter-nav-regions.json. Three notes, not
    // five: a key people skim is a key that is short.
    keys: [
      'One control in place of the column, reading the full path: “AQ-Module 300 / PMS7003”.',
      'The tree is intact inside it: same rows, same order, same subtitles.',
      ['Open, it covers the specifications you opened it to change. That is the objection to the dropdown again, and here I accepted it: it only covers them while you choose.'],
    ],
  },

  // -------------------------------------------------------------------------
  situ: {
    label: '06. In Place',
    tocIcon: 'check',
    title: 'How it holds up on the real page',
    lede: [
      'On a component sheet every string is the length you made it. Before handing over, I put the navigator into the real page with real content, to see what would break.',
    ],
    shots: [
      {
        img: 'station-overview',
        alt: 'The station overview state: a Station Components card listing both modules and their sensors, with the scope control reading “Station overview”.',
        cap: 'Where you land, and the one state with no path above it.',
        keys: [
          'The scope control reads “Station overview”, so the top level has a name like every other level.',
          'The panel answers with the station’s own parts. No empty state.',
          '“View module specs” selects that module in the navigator, so the two stay in step whichever you use.',
        ],
      },
      {
        img: 'nav-in-page',
        alt: 'The sensor detail page with the Station Navigator in the left column, the panel header beside it, and the tab bar above both.',
        cap: 'The split, on the real page.',
        keys: [
          ['The tabs pick ', { em: 'the aspect' }, ': specifications, deployment, data, network.'],
          ['The navigator picks ', { em: 'the subject' }, ': the station, a module, or a sensor.'],
          'The panel header repeats the subject you clicked, in the same words, where you were already looking.',
        ],
      },
      {
        img: 'long-content',
        alt: 'The same page with long specification values: a truncated tree node, a wrapped value, a stacked spec row and a wrapped card title.',
        cap: 'The four awkward cases on one screen.',
        keys: [
          'A tree node truncates: one row is always one line, so a long name never reflows the tree.',
          'A long value wraps under itself and the row grows with it. Nothing is clipped.',
          'Card titles wrap too, and the card grows to take them. The type never shrinks.',
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  why: {
    label: '07. Why These Choices',
    tocIcon: 'question',
    title: 'The reason behind each decision',
    lede: [
      'Each of these came up in review. Having a reason to point at was easier than arguing from taste.',
    ],
    items: [
      { icon: 'eye', t: 'Visibility of status', note: 'Nielsen 1', d: 'The panel header repeats the exact name you clicked, where you were already looking.' },
      { icon: 'question', t: 'Recognition over recall', note: 'Nielsen 6', d: '“OX-B431” means nothing on its own. The “O₃ · NO₂” underneath it is what a researcher is scanning for.' },
      { icon: 'compare', t: 'Never colour alone', note: 'WCAG 1.4.1', d: 'Selection is a bar and a weight change as well as a tint. Levels are icon shapes.' },
      { icon: 'keyboard', t: 'Selecting is not folding', note: 'WAI-ARIA', d: 'Folding a row hides and shows the rows under it. It never changes what the panel is showing.' },
    ],
  },

  // -------------------------------------------------------------------------
  open: {
    label: '08. Still Open',
    tocIcon: 'waiting',
    title: 'What I would want to know next',
    lede: [
      'The navigator is built into the pilot of the product. I ran feedback sessions with the team as the design came together, and summative testing follows in February 2027. Three questions are still open, and none of them is mine to settle alone.',
    ],
    items: [
      'Whether calibration and maintenance vary from sensor to sensor. If they do, those fields belong in Technical Specifications, where the navigator can reach them. I put it to the people who run the stations, and it was still open when I left.',
      'What happens below 1024 px in practice. The dropdown fallback is written down, never drawn or built.',
      'Whether three levels holds up for a single instrument with sensors built in, where there is no station and no separate modules.',
    ],
  },
}

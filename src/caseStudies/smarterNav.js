// ---------------------------------------------------------------------------
// ALL COPY FOR "MAKING A SENSOR STATION NAVIGABLE" (SMARTER, part 1 of 3).
// Layout is in SmarterNavPage.jsx; nothing below is styling. See DESIGN.md
// §4.13 and §11e.
//
// VOICE: the Guide case studies' (§11c), not a spec sheet's. First person,
// active, and it tells the reader where they are before it tells them what was
// decided. An earlier version read as a rigid list of assertions with no
// context, which is the note Urvi gave on 2026-09-25. Concretely:
//
//   - Say what SMARTER is and who uses it before naming its parts.
//   - "I" and "we", not the passive voice.
//   - Emphasis lives in the data as { em } runs, exactly as guide1.js does it,
//     and rich.jsx turns them into markup. Bold italic in running prose, bold
//     inside a card.
//   - A little warmth is allowed. The Guide's copy has jokes in it.
//
// SHAPE: a section is a label, a title, at most two short paragraphs, then the
// content breaks into whatever form it actually is. TCTD sets the visual
// language, not the structure.
//
// NOTHING IS INVENTED. No outcome figures, because none exist: this shipped as
// a spec and a prototype and has not been tested with users. `stats` counts
// the work, not its effect, and the work card carries no `metrics` key.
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
    title: 'Built for one sensor, used for a whole station',
    lede: [
      'SMARTER is a catalogue of environmental sensors. A researcher planning a study uses this page to choose what to measure with.',
      [
        'I inherited a page drawn around ',
        { em: 'one instrument' },
        ': a header, a row of tabs, a column of specifications. A real deployment is a station holding modules, and modules holding sensors, with specifications at a different level each step.',
      ],
    ],
    flowLabel: 'So the page had to carry three levels at once',
    flow: ['EnviroStation Pro 5000', 'AQ-Module 300', 'PMS7003'],
    note: 'Every station, module and sensor named here is one the spec sheets use, so the screens and the words match.',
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
    problems: [
      { t: 'Three fills, no meanings', d: 'Grey, pale grey, navy, and nothing said what any meant. A selected row and a container looked alike.' },
      { t: 'Two things claiming to be “you are here”', d: 'The selected row copied the tab pill above it. Both claimed to say where you were.' },
      { t: 'Indented pills that read as buttons', d: 'Pills of different widths, stacked. Twelve pixels of indent from platform to module, too little to read as a level.' },
      { t: 'One column doing three jobs', d: 'A level, a category and a manufacturer shared one column, with nothing to say which you were reading.' },
      { t: 'No way to fold anything', d: 'Modules held sensors with no chevron to collapse them. On a big station that is a long list.' },
      { t: 'No idea what was clickable', d: 'Filled rows read as buttons, sensor rows as plain text. What you most wanted to click looked least clickable.' },
    ],
    img: 'before',
    alt: 'The first Instrument Tree card with seven numbered notes beside it, one for each thing that made it hard to read.',
    cap: 'The notes pinned to the card they describe. The seventh is the name: “instrument tree” is the database’s term, which is why the replacement is not called one.',
  },

  // -------------------------------------------------------------------------
  rule: {
    label: '03. Design Strategy',
    tocIcon: 'strategies',
    title: 'Giving the two controls different jobs',
    lede: [
      [
        'All six were one problem: ',
        { em: 'the navigator and the tabs were both telling you where you were' },
        ', and a reader had to pick which one to believe.',
      ],
      'So I gave them different jobs. The navigator picks the subject: the station, a module or a sensor. The tabs pick the aspect: specifications, deployment, data, network. Selection then had to stop imitating the tab pill, so it became a tint, a bar and a change of weight.',
    ],
    pullLabel: 'The floor I set for it',
    pull: '“Selection is a bar and a weight change as well as a tint, and levels are carried by icon shape. Both of those survive greyscale, so neither depends on anyone seeing colour.”',
    img: 'after',
    alt: 'The Station Navigator with seven numbered answers beside it, one for each note on the card it replaces.',
    cap: 'The same seven numbers, answered. Each fix sits where its problem was on the sheet above it.',
  },

  // -------------------------------------------------------------------------
  click: {
    label: '04. What a Click Does',
    tocIcon: 'keyboard',
    title: 'The navigator and the panel say the same words',
    lede: [
      [
        'The split only works if you can see it, so the two say the same words: whatever you click is named again at the top of what you get. Folding stays out of it. It tidies the tree and ',
        { em: 'never moves your selection' },
        '.',
      ],
    ],
    steps: [
      { t: 'Pick the station', d: 'You get the specs shared by the whole station, and no path line, because this is the top of the tree.' },
      { t: 'Pick a module', d: 'It unfolds, and the panel header takes its name so you can see the swap happen.' },
      { t: 'Pick a sensor', d: 'The path grows a third level. Fold its parent and a dot marks where you left off.' },
    ],
    img: 'click-does',
    alt: 'Three states side by side, station selected then module selected then sensor selected with MetStation folded, each with the panel header it produces underneath.',
    cap: 'Three selections and the header each produces. The dashed line follows one name from the row you clicked to the top of the panel.',
  },

  // -------------------------------------------------------------------------
  states: {
    label: '05. Row Anatomy',
    tocIcon: 'layers',
    title: 'One row, six states, no exceptions',
    lede: [
      'The old card had rows of four different widths, which is how you end up guessing what is clickable. Every row is now identical: same height, same hover, same hit area at every depth.',
      'Hierarchy comes from where a row sits. Fill does not carry it.',
    ],
    // A redline list, not a bar chart. These are specification values, not
    // magnitudes worth comparing against each other.
    specs: [
      { k: 'Row height', v: '48 px', note: 'Identical at all three levels' },
      { k: 'Indent step', v: '20 px', note: 'Text starts at +42' },
      { k: 'Selection bar', v: '3 × 28', note: 'Carries selection without colour' },
      { k: 'Icon', v: '16 px', note: 'Its shape is what tells you the level' },
      { k: 'Chevron slot', v: '16 px', note: 'Held even on rows that cannot fold' },
      { k: 'Corner radius', v: '6 px', note: 'Borrowed from the panel card' },
    ],
    note: 'Hover is #F3F4F6, a colour the system already had. Focus is a 2 px navy ring, so anyone driving this with arrow keys can see where they are.',
    img: 'row-states',
    alt: 'The six row states: default, hover, selected, keyboard focus, folded, and folded while holding the selection.',
    cap: 'Six states on one row. The measurements above are this sheet’s redlines, set as text so they stay legible at any width.',
  },

  // -------------------------------------------------------------------------
  rules: {
    label: '06. The Interaction Contract',
    tocIcon: 'rule',
    title: 'The interaction rules, written out in full',
    lede: [
      'A tree that behaves almost like every other tree is worse than one that behaves exactly like them. This follows the WAI-ARIA tree view pattern, so the keyboard map is the one people already have.',
      'Everything above is a picture of the component. This is the table I handed the developer.',
    ],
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
    label: '07. Scope',
    tocIcon: 'priority',
    title: 'Scoping the navigator to the tab that needs it',
    lede: [
      'Technical Specifications change from one sensor to the next. Deployment, Data and Network describe the whole instrument and stay put whichever sensor you pick.',
      'So on three of the four tabs it has nothing to control, and it stands down.',
    ],
    moves: [
      {
        t: 'Scope it to the tab that needs it',
        sub: 'It collapses at Deployment',
        label: 'What it does',
        body: ['It appears on Technical Specifications and folds away as you scroll into Deployment, where it stops being able to change anything. The cards narrow ', { em: 'only inside that tab' }, ', so nothing below shifts.'],
      },
      {
        t: 'Skip to a section, never filter one out',
        sub: 'Everything stays on the page',
        label: 'What I tried first',
        body: 'A dropdown came first and did not survive review: it hid the structure it existed to explain.',
      },
    ],
    question: {
      label: 'A question drawing could not settle',
      body: 'Deployment & Operation holds Calibration Guideline, Maintenance Method and Maintenance Frequency. A particle sensor and a gas sensor are serviced differently, so those may belong in Technical Specifications, where the navigator can reach them.',
      after: 'An information architecture question, so it went to the people who run the stations. Still open when I handed over.',
    },
    img: 'scope-dropdown',
    alt: 'The navigator collapsed into a single “Showing specs for” control above the technical specifications panel, open to show the tree inside it.',
    cap: 'The navigator as one control.',
    // Numbered to the pins in tools/smarter-nav-regions.json. Three notes, not
    // five: a key people skim is a key that is short.
    keys: [
      'One control in place of the column, reading the full path: “AQ-Module 300 / PMS7003”.',
      'The tree is intact inside it: same rows, same order, same subtitles.',
      ['Open, it covers the values it exists to scope, which is ', { em: 'the objection the review raised' }, '.'],
    ],
  },

  // -------------------------------------------------------------------------
  situ: {
    label: '08. In Place',
    tocIcon: 'check',
    title: 'How it holds up on the real page',
    lede: [
      'On a component sheet every string is the length you made it. Before handing over, I put the navigator into the real page and went looking for what would break.',
      'It has to carry a station overview with sub-cards of its own, and values long enough to wrap, stack or truncate, usually all three at once.',
    ],
    shots: [
      {
        img: 'station-overview',
        alt: 'The station overview state: a Station Components card listing both modules and their sensors, with the scope control reading “Station overview”.',
        cap: 'Where you land. The only state with no path line above it, because there is nothing above the station.',
        keys: [
          'The scope control reads “Station overview”, so the top of the tree names itself like every other level.',
          'The panel answers with the station’s own parts. No empty state.',
          '“View module specs” selects that module in the navigator, so the two stay in step whichever you use.',
        ],
      },
      {
        img: 'nav-in-page',
        alt: 'The sensor detail page with the Station Navigator in the left column, the panel header beside it, and the tab bar above both.',
        cap: 'The split the whole component rests on, in one screen.',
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
          'A label wider than 120 px drops its value onto its own line, still right aligned.',
          'Card titles wrap too, and the card grows to take them. The type never shrinks.',
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  why: {
    label: '09. Why These Choices',
    tocIcon: 'question',
    title: 'The principle behind each decision',
    lede: [
      'Every call above answers to something well established, which is what let me defend them in review without falling back on taste.',
    ],
    items: [
      { icon: 'eye', t: 'Visibility of status', note: 'Nielsen 1', d: 'The panel header repeats the exact name you clicked, where you were already looking.' },
      { icon: 'question', t: 'Recognition over recall', note: 'Nielsen 6', d: '“OX-B431” means nothing on its own. “O₃ · NO₂” underneath it means everything.' },
      { icon: 'compare', t: 'Never colour alone', note: 'WCAG 1.4.1', d: 'Selection is a bar and a weight change as well as a tint. Levels are icon shapes.' },
      { icon: 'states', t: 'Big, even targets', note: 'Fitts’s law', d: 'Full-width rows give every node the same generous hit area. Pills would shrink with depth.' },
      { icon: 'keyboard', t: 'Selecting is not folding', note: 'WAI-ARIA', d: 'Folding is housekeeping. It never changes what the panel is showing.' },
      { icon: 'rule', t: 'If it needs a legend, fix the control', note: null, d: 'The old card shipped with a Tree Key to explain it. The new one needs no legend, so it has none.' },
    ],
  },

  // -------------------------------------------------------------------------
  open: {
    label: '10. Still Open',
    tocIcon: 'waiting',
    title: 'What I would want to know next',
    lede: [
      'This left my hands as a specification and two clickable prototypes. It has not met a real researcher yet, and none of the three below is mine to settle alone.',
    ],
    items: [
      'Whether calibration and maintenance vary per sensor, which decides how far the navigator should reach.',
      'What happens below 1024 px in practice. The dropdown fallback is written down, never drawn or built.',
      'Whether three levels holds up for an instrument that is one instrument with sensors inside, not a station of modules.',
    ],
  },
}

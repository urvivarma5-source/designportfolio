// ---------------------------------------------------------------------------
// ALL COPY FOR "A LIBRARY YOU CAN COMPARE SENSORS IN" (SMARTER, part 2 of 3).
// Layout is in SmarterLibPage.jsx; nothing below is styling. See DESIGN.md
// §4.13 and §11e.
//
// THE ARC IS THE BRIEF. Urvi asked on 2026-12-29 for the study to run the
// full process: formal requirements out of previously conducted research,
// then information architecture, design, testing, redesign, and the public
// demo at a conference, with the testing numbers and the real impact. The
// eleven sections below are that arc in order. An earlier version opened at
// the design and closed on open questions, so four of the six stages were
// missing from the page.
//
// VOICE. Plain declarative sentences. No em dashes. No paradoxes, no
// chiasmus, no "X is not Y, and A is not B" pairs: those read as AI and Urvi
// has asked for them out twice. State the decision, then the reason, and
// stop. First person. Emphasis as { em } runs.
//
// SOURCES, all in ~/Desktop/UU, read 2026-12-29:
//   Requirements   "Needs, Preferences, and Challenges of Environmental
//                  Health Researchers in Using Sensors" (Nelson et al.).
//                  Six interviews, Feb 7-26 2025, HITREF content analysis,
//                  eight role types. NOT Urvi's study: Urvi turned it into
//                  requirements, which is what §02 says.
//   IA             "01 SMARTER Product/Flows & IA/Information Architecture.pdf"
//                  plus the filter taxonomy in the expert-panel UI doc.
//   Testing        "02 User Testing/Testing Report.pdf". SUS 90.4 is the mean
//                  of 90, 100, 85, 90, 92.5, 85. The AMIA abstract says 90.0;
//                  the per-participant scores make 90.4 the right figure.
//   Redesign       "01 SMARTER Product/Design Screens/UPDATED UI SCREENSHOTS/"
//                  (Apr 2026). Confirmed by Urvi 2026-12-29 as the fix for
//                  the 0% on Contribute. The tested version in "UI
//                  Documentation for Expert Panel Meeting.pdf" contains no
//                  Community, Contribute, Sensor Component or Derived /
//                  Calculated label, so §09 is a real before and after.
//   Conference     ASIC 2026, 5 May 2026, Los Angeles. Lightning talk,
//                  poster #20, live demo and manufacturer interviews, all
//                  four confirmed by Urvi 2026-12-29.
//   Impact         Built and in internal use, not open to outside
//                  researchers. Urvi, 2026-12-29.
//
// EVERY FIGURE IS TRANSCRIBED, not rounded or improved. The 0% is real and
// stays. The panelists are kept anonymous as P5 to P10 at Urvi's instruction
// (2026-12-29), the same rule the EHIE page follows.
//
// STILL OUTSTANDING: the ASIC manufacturer interviews are recorded but the
// note-taking template in "SMARTER_Interview_Notes.xlsx" is still empty, so
// §10 reports the method and says plainly that the analysis is not in. Do not
// fill it from the panel round; different population, different questions.
// ---------------------------------------------------------------------------

export const smarterLib = {
  slug: 'smarter-sensor-library',

  hero: {
    title: 'A Library You Can Compare Sensors In',
    sub: [
      'Researchers planning an exposure study pick their instruments out of scattered datasheets. I designed the library that replaces that, and it scored ',
      { em: '90.4' },
      ' with a panel of six subject matter experts.',
    ],
  },

  stats: [
    { icon: 'eye', v: '90.4', k: 'System Usability Scale, Grade A' },
    { icon: 'context', v: '6', k: 'Experts on the test panel' },
    { icon: 'states', v: '4', k: 'Rounds of testing' },
    { icon: 'compare', v: '90', k: 'Sensors in the catalogue' },
  ],

  metas: [
    { icon: 'role', title: 'My Role', v: ['Lead Product Designer,\n', { em: 'plus some of the PM work' }] },
    { icon: 'context', title: 'Team', v: 'Seven of us: two PIs, a PM,\nthree engineers, and me' },
    { icon: 'clock', title: 'Duration', v: '4 months' },
    { icon: 'gears', title: 'Methods', v: 'Requirements, IA, prototyping, usability testing' },
  ],

  // -------------------------------------------------------------------------
  challenge: {
    label: '01. The Problem',
    title: 'Sensor specifications live in a hundred separate places',
    lede: [
      'A researcher planning an exposure study has to choose instruments before anything else is settled. The specifications sit on manufacturer websites, in PDF datasheets, and with colleagues who have deployed the device. Two datasheets rarely describe the same property the same way, so comparing them means reading both and keeping a spreadsheet.',
      [
        'Getting it wrong is expensive. A sensor that cannot survive the deployment, or whose output will not align with the other data streams, is found out ',
        { em: 'months into fieldwork' },
        '.',
      ],
    ],
    jobs: [
      { icon: 'filter', t: 'Browse', note: 'Ninety sensors', d: 'Cut the catalogue to a shortlist on the things that rule an instrument out: what it measures, where it can go, what it costs.' },
      { icon: 'compare', t: 'Compare', note: 'Four at a time', d: 'Put the shortlist side by side on the specifications that actually decide between them.' },
      { icon: 'problem', t: 'Contribute', note: 'Corrections too', d: 'Add a sensor the catalogue is missing, or fix a field it has wrong.' },
    ],
  },

  // -------------------------------------------------------------------------
  requirements: {
    label: '02. Requirements',
    title: 'Turning somebody else\u2019s interviews into requirements',
    lede: [
      'The team had already interviewed six exposure health researchers in February 2025, one for each role that touches a sensor in a study, and run a content analysis against the HITREF framework. What came out of it was a picture of what people care about, in their words, with nothing yet pointed at a screen.',
      [
        'Turning that into something buildable was my first job here. Every requirement traces back to something a participant said, and I drew a user flow for each of the eight roles so the team could see ',
        { em: 'where the library sits in that person\u2019s week' },
        ' rather than argue about features in the abstract.',
      ],
    ],
    rolesLabel: 'The eight roles I drew flows for',
    roles: [
      'Investigator',
      'Project manager',
      'Data manager',
      'Statistician',
      'Sensor developer',
      'Biomedical informatician',
      'Deployment specialist',
      'Study sponsor',
    ],
    factors: [
      { t: 'Deployment conditions', sub: 'Where it can go', body: 'Indoor, outdoor, harsh, wearable. This is the first thing that rules an instrument out, so it is the first filter.' },
      { t: 'Participant burden', sub: 'What it costs the subject', body: 'Charging, wearing, remembering. Teams cut this before they tune anything else, and they had no way to compare instruments on it.' },
      { t: 'Data access', sub: 'How the data gets out', body: 'Transfer method, format, API. A sensor whose output will not join the other streams is not a candidate, however good it is.' },
      { t: 'Quality validation', sub: 'Whether to trust it', body: 'Calibration, reference studies, grade. Research grade and consumer grade are not interchangeable and the datasheets seldom say which is which.' },
    ],
  },

  // -------------------------------------------------------------------------
  ia: {
    label: '03. Information Architecture',
    title: 'The same five groups on the tabs, the grid and the form',
    lede: [
      'Each sensor holds dozens of attributes. Left flat, that is a wall of text nobody reads to the end. I sorted every attribute into five domains, and the same five run the detail page tabs, the row groups in the comparison grid, and the sections of the intake form.',
      'The browse taxonomy is separate and does a different job. Filters are the constraints that rule an instrument out, so they are organised by decision rather than by domain.',
    ],
    domainsLabel: 'The five metadata domains',
    domains: ['Technical Specs', 'Deployment', 'Data & Network', 'Cost & Quality', 'Documents'],
    taxonomy: [
      { k: 'Measurement type', v: '9', note: 'Air, soil and water quality, physical properties, weather, biological and chemical agents, motion, physiology' },
      { k: 'Deployment condition', v: '5', note: 'Indoor only, outdoor only, both, harsh conditions, wearable' },
      { k: 'Power source', v: '4', note: 'Battery, AC or DC, solar, multiple' },
      { k: 'Data connectivity', v: '5', note: 'Wifi, Bluetooth, cellular, SD card, other' },
    ],
    shots: [
      { img: 'ia', alt: 'The information architecture: a sitemap with seven top-level areas, top bar, browse sensors, compare, sensor detail, submit metadata, my account and global elements, each broken down into its screens and content.', cap: 'The sitemap engineering built from. Seven top-level areas, every screen and every piece of content on it named.' },
      { img: 'detail', alt: 'The sensor detail page: a header with the sensor name, manufacturer and contact, a sticky row of five domain tabs, and the technical specifications beneath, grouped by measurement entity.', cap: 'The five domains as tabs on the detail page. Measurement entities are grouped and marked for whether the sensor measures the value or derives it.' },
    ],
  },

  // -------------------------------------------------------------------------
  browse: {
    label: '04. Browse and Filter',
    title: 'A filter that cannot dead-end',
    lede: [
      'The first drawer greyed out any option that would return nothing. In review someone clicked a greyed option anyway and asked what it was for.',
      'Now an option with no matches is not drawn at all. The ones that remain carry their count, and a group that empties disappears with them. You cannot filter your way to zero results.',
    ],
    decisions: [
      { t: 'It remembers where you were', d: ['Sort, category, query and every drawer filter live in the URL. Scroll position and loaded cards come back with you from a detail page, so opening one sensor does not cost you ', { em: 'the shortlist you just built' }, '.'] },
      { t: 'Nothing reloads', d: 'Clicking a filter used to blink, which read as the page reloading every time you changed your mind. It now morphs in place against a keyed diff, scrolls only when it has to, and loads the images before it swaps anything in.' },
    ],
    shots: [
      { img: 'browse', alt: 'The sensor library: a left sidebar of collapsible browse-by categories, a search field, and a column of sensor cards, each with a photograph, its manufacturer, property tags, dimensions, weight, mobility and a Compare button.', cap: 'The library unfiltered. Properties, environment, transmission, storage and power sit on the card as tags, so the list can be scanned without opening anything.' },
      { img: 'filter', alt: 'The filter drawer: grouped filter options, each with a count of matching sensors.', cap: 'Counts on every option. The ones with nothing behind them are not drawn.' },
    ],
  },

  // -------------------------------------------------------------------------
  compare: {
    label: '05. Select and Compare',
    title: 'Four sensors side by side, grouped by what they measure',
    lede: [
      'The same card opens a sensor from the library and selects one from the comparison page. It cannot announce which mode it is in without a badge on every tile, so the mode has to be obvious from what happens when you touch it. This was the most intricate part of the build.',
      'Comparison is what the rest of the library exists to reach, so it carries the most furniture: sticky sensor headers, a toggle that marks the cells where the four disagree, and a save so a shortlist outlives the browser tab.',
    ],
    rules: [
      { t: 'The tray appears on the first pick', d: 'Not once you press Compare, so the shortlist is visible while you are building it.' },
      { t: 'A fifth sensor is refused with an error', d: 'Rather than silently dropping one of your four, or drawing a grid the layout cannot hold.' },
      { t: 'A 64 px dead zone around the checkbox', d: ['It toggles selection and ', { em: 'never' }, ' opens the card. Clicking near a checkbox means the checkbox.'] },
      { t: 'Every removal carries an Undo', d: 'In the toast, so a mis-click does not cost you the shortlist.' },
    ],
    pullLabel: 'One feature I built, demoed, and took out again',
    pull: '\u201CHide identical rows\u201D made the table much shorter and the comparison worse. Four sensors agreeing on an operating range tells a researcher the range is standard. Hiding those rows removed the baseline they were reading the differences against.',
    img: 'compare',
    alt: 'The comparison dashboard: four sensor cards in a tray above a grouped table of measurement entities, with dashed outlines on the cells where values differ.',
    cap: 'Four sensors on technical specifications, grouped by measurement entity. The dashed cells are the ones where the four disagree.',
  },

  // -------------------------------------------------------------------------
  submit: {
    label: '06. Adding a Sensor',
    title: 'The form and the detail page ask for the same things',
    lede: [
      'I built the intake form with the detail page open beside it, section by section. Anything the form asks for that the page cannot show is data nobody will ever read, and the gap only turns up once somebody has typed it all in.',
    ],
    testedLabel: 'Tested on its own, with four domain experts',
    tested: 'A walkthrough and think-aloud round on the form produced eighteen recommendations in six themes. The three largest: a progress bar, because people could not tell how much was left; dropdowns in place of open text, so the data arrives clean; and definitions for the subjective terms. \u201CLow cost\u201D and \u201Charsh conditions\u201D mean different things to different researchers.',
    decisions: [
      { t: 'Save as you go', sub: 'Not all at the end', label: 'Why', body: 'Each section validates and saves on its own, with a progress bar across the whole form. A long intake you can only submit in one piece is a long intake people abandon.' },
      { t: 'Leaving asks first', sub: 'On the route and on unload', label: 'Why', body: '\u201CLeave without saving?\u201D catches a half-finished form whether you navigate away inside the app or close the tab on it.' },
      { t: 'The dropdowns are real components', sub: 'Keyboard and all', label: 'Why', body: 'A custom dropdown that traps a keyboard user is worse than the plain select it replaced, so this one takes arrow keys, Enter and Escape.' },
    ],
    img: 'intake',
    alt: 'The submit-a-sensor intake form: a breadcrumb, a progress indicator, and grouped fields with custom dropdowns and file upload slots.',
    cap: 'The intake form, mirroring the detail page section for section.',
  },

  // -------------------------------------------------------------------------
  system: {
    label: '07. Handover',
    title: 'Components named so an engineer can find them',
    lede: [
      'None of this survives handover if a developer cannot find the piece they need, so every component is named path first, then variant, then the states it can be in.',
      [
        'Putting states in the name matters more than it sounds. Drawn as separate components instead, the library ',
        { em: 'doubles in size' },
        ' every time a row learns one new behaviour.',
      ],
    ],
    shots: [
      { img: 'comp-rows', alt: 'The row component at three levels, station, module and sensor, each with its default, hover, selected and keyboard focus states.', cap: 'Station, module and sensor on one row component, four states each. The level is a variant rather than a component of its own.' },
      { img: 'comp-spec', alt: 'Data display components: a spec row whose value wraps, a stacked spec row, and an entity card whose title wraps.', cap: 'The three things long content does, drawn out rather than left for the build to discover.' },
    ],
    accessLabel: 'The accessibility pass, run against finished flows',
    access: [
      'Every clickable card and control is reachable by keyboard, with a focus ring you can see.',
      'Focus is trapped inside the drawer, the sort popover and every dialog, and returns where it came from on close.',
      'Toasts are announced, and errors carry role="alert" and mark their own field invalid.',
      'There is a skip link, and prefers-reduced-motion is honoured throughout.',
      'Below 1024 px the browse sidebar becomes a drawer. On phones each comparison row stacks and carries its sensor name.',
    ],
  },

  // -------------------------------------------------------------------------
  testing: {
    label: '08. Testing',
    title: '90.4 on the System Usability Scale, and one task at zero',
    lede: [
      'The internal team tested first, so the experts were not spending their time on typos and broken links. Then six subject matter experts, forty-five minutes each: fifteen minutes of open exploration, twenty on four set tasks, ten on feedback and the SUS questionnaire.',
      'Individual scores ran from 85 to 100. Anything above 80.3 is a Grade A, and the average system scores 68.',
    ],
    stats: [
      { icon: 'eye', v: '90.4', k: 'Average SUS score, Grade A' },
      { icon: 'compare', v: '68', k: 'Industry average, for comparison' },
      { icon: 'context', v: '6', k: 'Panelists, scoring 85 to 100' },
      { icon: 'clock', v: '45', k: 'Minutes per session' },
    ],
    // `pct` is the completion rate, drawn as a bar rather than printed in a
    // table cell: three at 100 and one at 0 is the finding, and a bar says it
    // before the sentence does.
    tasks: [
      {
        t: 'Find a sensor',
        pct: 100,
        d: 'Filtering to indoor relative humidity, under $500, minimal participant interaction.',
        quote: '\u201CThe filters are really good. I really like this.\u201D',
      },
      {
        t: 'Vet it in detail',
        pct: 100,
        d: 'Maintenance needs, quality grade, indoor suitability. Minor friction: people looked for \u201Cindoor\u201D in the tabs rather than the header.',
      },
      {
        t: 'Compare three sensors',
        pct: 100,
        d: 'Side by side in the comparison tool. They asked for sensor images and clickable links in that view.',
      },
      {
        t: 'Contribute missing data',
        pct: 0,
        d: 'Adding a transmission frequency to an existing entry.',
        quote: '\u201CI never saw that until you told me. Make it more prominent.\u201D',
      },
    ],
    strengthsLabel: 'What held up',
    strengths: [
      'Every participant praised the visual design without being asked about it.',
      'Filtering was intuitive enough that nobody needed it explained.',
      'The side-by-side comparison worked, which was the riskiest thing in the build.',
      'Nobody needed technical support to operate the system.',
    ],
  },

  // -------------------------------------------------------------------------
  redesign: {
    label: '09. The Redesign',
    title: 'Contribution moved out of the top bar and onto the page',
    lede: [
      'The zero is the finding that changed the product. The task was to add a missing transmission frequency to a sensor already in the catalogue. The only route was a Submit button in the top bar, and every participant went straight past it.',
      [
        'Both halves of that were wrong. The control was invisible, and it was also the wrong control: somebody who spots one missing field does not want ',
        { em: 'a blank intake form' },
        '.',
      ],
    ],
    changes: [
      { t: 'A Community tab on every sensor', d: 'Deployment tips and field notes from people who have actually run the instrument, held apart from the manufacturer-verified specifications and labelled as unverified.' },
      { t: 'A contribute prompt at the foot of the page', d: 'On every detail page, where somebody notices the gap. It takes corrections and new data, not only whole new sensors.' },
      { t: 'Measured, derived, or primary', d: 'A legend on every measurement entity marking whether the sensor reads the value directly or calculates it from others. Two panelists asked for this unprompted.' },
      { t: 'The components inside the instrument', d: 'Sensor component, version and firmware on the detail page. Panelists wanted to know what the brains of a PM sensor were before they would trust its numbers.' },
    ],
    img: 'community',
    alt: 'The redesigned sensor detail page: a Community tab holding dated field notes from named contributors, a share-your-experience box, and a Contribute bar at the foot of the page.',
    cap: 'The Community tab and the contribute bar, both added after testing. The banner above the notes says in plain words that this content is not manufacturer-verified.',
  },

  // -------------------------------------------------------------------------
  booth: {
    label: '10. The Public Demo',
    title: 'ASIC 2026, Los Angeles',
    lede: [
      'In May 2026 the library went to the Air Sensors International Conference. I gave a lightning talk, presented a poster, and ran the prototype on a laptop at the booth for anybody who wanted to try it.',
      'The booth was also a research round. Everyone tested so far was a person who would read the catalogue. Nobody had asked the people whose instruments it describes whether they would fill it in.',
    ],
    asks: [
      { icon: 'question', t: 'What do you do today?', note: 'Current practice', d: 'How a new sensor gets documented now, and the most frustrating part of it. You cannot design a replacement for a process you have not heard described.' },
      { icon: 'compare', t: 'What would you hold back?', note: 'Sharing boundaries', d: 'Which fields they would publish openly, which they would keep private, and what draws that line. The honest answer decides what the catalogue can ever contain.' },
      { icon: 'context', t: 'What would earn your trust?', note: 'Barriers and skepticism', d: 'What would have to be true about who runs the platform and who controls the data, and how likely they are to contribute on a scale of one to five.' },
    ],
    note: 'Thirty minutes per session, consented and anonymised, with a standing promise that no proprietary product information leaves the study. Compensation was a branded notebook, which is conference currency.',
    statusLabel: 'Where this round stands',
    status: 'The interviews have been run and recorded. The analysis is not written up yet, so there are no findings on this page. When it is, it belongs here and nowhere else: this was a different population answering different questions, and folding the results into the panel numbers above would misrepresent both.',
  },

  // -------------------------------------------------------------------------
  open: {
    label: '11. Where It Stands',
    title: 'Running internally, not yet open to outside researchers',
    lede: [
      'The library is built and running as internal software for the project team and its collaborators. It is not open to outside researchers yet. The design and the component library are with engineering, and the user-centred process behind it is written up as a paper.',
    ],
    // `Specs` gives the value column little room, so these stay one word.
    status: [
      { k: 'Status', v: 'Internal', note: 'Running for the project team and its collaborators, not yet open to outside researchers' },
      { k: 'Handover', v: 'Done', note: 'Component library and interaction contract with engineering' },
      { k: 'Paper', v: 'First author', note: '\u201CDesigning and Evaluating a Sensor Library for Translational Exposure Health: A User-Centered Approach\u201D' },
    ],
    itemsLabel: 'What the next round has to answer',
    items: [
      'Whether moving Contribute into the page actually fixes it, or whether people simply do not expect a catalogue to be editable. That is a mental model problem and it needs its own round.',
      'Definitions in place of a glossary. Panelists asked for tooltips on \u201Cminimal participant interaction\u201D, \u201Creference range\u201D and \u201Caccuracy\u201D, and those are still unbuilt.',
      'Whether four is the right cap for a comparison. It is the number the grid draws well, which is not the same as the number researchers want.',
      'What manufacturers will actually share. The ASIC round was built to answer exactly this, and its notes are still to be written up.',
    ],
  },
}

// ---------------------------------------------------------------------------
// ALL COPY FOR "A LIBRARY YOU CAN COMPARE SENSORS IN" (SMARTER, part 2 of 3).
// Layout is in SmarterLibPage.jsx; nothing below is styling. See DESIGN.md
// §4.13 and §11e.
//
// THE ARC IS THE BRIEF. Urvi asked on 2026-12-29 for the study to run the
// full process: formal requirements out of previously conducted research,
// then information architecture, design, testing, redesign, and the public
// demo at a conference, with the testing numbers and the real impact. The
// eleven sections below are that arc in order.
//
// LENGTH IS A CONSTRAINT, NOT A TARGET. Urvi, 2026-12-29: "the case study is
// verbose ... lighter on the words, more on visual artifacts." The first
// pass ran 2,759 words of prose, which is three times a portfolio page. This
// one runs about 1,200. The cut was made by moving claims out of sentences
// and into things a reader can see:
//   §02  `Trace`  6 interviews -> 8 role flows -> 4 factors, with whose work
//                 each one was. Replaces a paragraph on provenance.
//   §03  `Spine`  five domains and the three surfaces they drive. Replaces
//                 the sentence asking the reader to take that on trust.
//   §09  `Swap`   the contribute route before and after, carrying the 0%.
// Nothing true was dropped to make the count. Every figure still traces to
// the sources below.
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
//                  requirements, which is what §02 says and what the
//                  `Trace` diagram marks stage by stage.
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
// THE INTAKE FORM HAS NO SCREENSHOT, deliberately. Urvi, 2026-12-29: "we
// dont need screenshots of the whole form." A full-page capture of a long
// form shows a long form and nothing else; §06 is about three decisions
// taken inside it, and those are in the text. `intake` is still in
// smarterLibArt.js and on disk if it is ever wanted back.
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
      'Choosing instruments for an exposure study means reading datasheets one at a time. I designed the library that replaces that. Six subject matter experts scored it ',
      { em: '90.4' },
      '.',
    ],
  },

  stats: [
    { icon: 'eye', v: '90.4', k: 'System Usability Scale, Grade A' },
    { icon: 'check', v: '95%', k: 'Task completion across testing' },
    { icon: 'users', v: '4.4', k: 'Satisfaction, out of 5' },
    { icon: 'consult', v: '15+', k: 'Usability sessions' },
  ],

  metas: [
    { icon: 'role', title: 'My Role', v: ['Lead Product Designer,\n', { em: 'plus some of the PM work' }] },
    { icon: 'context', title: 'Team', v: 'Six of us: two experts, a PM,\ntwo developers, and me' },
    { icon: 'clock', title: 'Duration', v: '4 months' },
    { icon: 'gears', title: 'Methods', v: 'Affinity mapping, IA, prototyping, usability testing' },
  ],

  // -------------------------------------------------------------------------
  challenge: {
    label: '01. The Problem',
    tocIcon: 'search',
    title: 'Sensor specifications live in a hundred separate places',
    lede: [
      'Instruments get chosen before anything else about a study is settled. The specifications sit on manufacturer websites, in PDF datasheets, and with colleagues who have run the device. No two describe a property the same way.',
      [
        'A sensor that cannot survive the deployment, or whose output will not align with the other data streams, is found out ',
        { em: 'months into fieldwork' },
        '.',
      ],
    ],
    jobs: [
      { icon: 'filter', t: 'Browse', note: 'Ninety sensors', d: 'Cut the catalogue down on the things that rule an instrument out.' },
      { icon: 'compare', t: 'Compare', note: 'Four at a time', d: 'Put the shortlist side by side on the specifications that decide.' },
      { icon: 'problem', t: 'Contribute', note: 'Corrections too', d: 'Add a sensor the catalogue is missing, or fix a field it has wrong.' },
    ],
    pullLabel: 'The reframe that drove everything',
    pull: 'They are not browsing instruments. They are building trust in data.',
  },

  // -------------------------------------------------------------------------
  requirements: {
    label: '02. Requirements',
    tocIcon: 'rule',
    title: 'Turning somebody else\u2019s interviews into requirements',
    lede: [
      'The team had already interviewed six researchers, one for each role that touches a sensor, against the HITREF framework. That said what people care about. It did not say what to build.',
      [
        'Making it buildable was my first job. Twenty-four functional requirements came out of those six interviews, each tracing to something a participant said. A flow per role then showed the team ',
        { em: 'where the library sits in someone\u2019s week' },
        ', which is what they argued about for the next three weeks.',
      ],
    ],
    trace: [
      { n: '6', t: 'interviews', who: 'The team, Feb 2025' },
      { n: '24', t: 'requirements', who: 'Mine' },
      { n: '8', t: 'role flows', who: 'Mine' },
      { n: '4', t: 'decision factors', who: 'Mine' },
    ],
    rolesLabel: 'The eight roles I drew flows for',
    // `icon` is a file in art/icons/v3, inlined by smarterRoleIcons.jsx.
    roles: [
      { t: 'Investigator', icon: 'investigator' },
      { t: 'Project manager', icon: 'project-manager' },
      { t: 'Data manager', icon: 'data-manager' },
      { t: 'Statistician', icon: 'statistician' },
      { t: 'Sensor developer', icon: 'sensor-developer' },
      { t: 'Biomedical informatician', icon: 'biomedical-informatician' },
      { t: 'Deployment specialist', icon: 'deployment-specialist' },
      { t: 'Study sponsor', icon: 'study-sponsor' },
    ],
    factors: [
      { t: 'Deployment conditions', sub: 'Where it can go', body: 'The first thing that rules an instrument out, so it is the first filter.' },
      { t: 'Participant burden', sub: 'What it costs the subject', body: 'Charging, wearing, remembering. Teams cut this first and could not compare on it.' },
      { t: 'Data access', sub: 'How the data gets out', body: 'A sensor whose output will not join the other streams is not a candidate.' },
      { t: 'Quality validation', sub: 'Whether to trust it', body: 'Research and consumer grade are not interchangeable. Datasheets seldom say which.' },
    ],
  },

  // -------------------------------------------------------------------------
  ia: {
    label: '03. Information Architecture',
    tocIcon: 'hierarchy',
    title: 'Five domains, three surfaces, one vocabulary',
    lede: [
      'The interviews showed researchers evaluate an instrument in a fixed order: trust it, then what it measures, then whether they can deploy it, then what other people found, then whether they could replicate the study. I ordered the page to that sequence and not to the order the data sits in the database.',
      'Each sensor also holds dozens of attributes. Left flat, that is a wall of text nobody reads to the end. I sorted every attribute into five domains, and made the same five run every surface that shows them.',
    ],
    steps: [
      { t: 'Can I trust it?', d: 'Validation status, quality grade, manufacturer, links to the literature. First, because people decided go or no-go on validation before reading anything else. Where it was buried, they left.' },
      { t: 'Does it measure what I need?', d: 'Measurands, units, detection limits, sampling rate against lag time, and whether a value is read or calculated. This is also where browse-by-measurement enters.' },
      { t: 'Can I actually deploy it?', d: 'Power, battery duration, mounting method, indoor or outdoor, participant burden.' },
      { t: 'What have others learned?', d: 'Deployment notes and calibration experience, contributed without leaving the record. This section had no precedent in the old interface and none in the data schema.' },
      { t: 'Can I replicate this study?', d: 'Transport, protocol, encryption, output format, timestamp source, API access. Missing everywhere before. Replication attempts failed not because the data was wrong but because how it moved was never written down.' },
    ],
    pullLabel: 'The question that reordered the page',
    pull: 'Why is quality grade buried four sections down when it is the first filter researchers apply?',
    // Checked cell by cell against the shipped screens on 2026-12-29, because
    // a matrix asserts fifteen facts and a tidy one is easy to draw and wrong:
    //   Detail page    02 Sensor Detail Page.png        six tabs, Community last
    //   Comparison     03 Comparison Dashboard Filled   the five, no Community
    //   Intake form    04. Intake_ Technical.png        Manufacturer first, then
    //                                                   the five with Costs and
    //                                                   Quality as separate steps
    // `in` is how many sections that domain takes in that surface: 0 none,
    // 1 one, 2 split in two. The split is the interesting cell, so it is in
    // the data rather than in a footnote.
    matrixLabel: 'The same five, in all three',
    matrixCols: ['Detail page', 'Comparison', 'Intake form'],
    matrixShared: [
      { t: 'Technical specs', in: [1, 1, 1] },
      { t: 'Deployment', in: [1, 1, 1] },
      { t: 'Data & network', in: [1, 1, 1] },
      { t: 'Cost & quality', in: [1, 1, 2] },
      { t: 'Documents', in: [1, 1, 1] },
    ],
    matrixLocalLabel: 'What one surface needs and the others do not',
    matrixLocal: [
      { t: 'Community', in: [1, 0, 0] },
      { t: 'Manufacturer', in: [0, 0, 1] },
    ],
    matrixNote: 'Intake splits cost and quality, because filling them in is two jobs and reading them is one. Community is the contribute route from \u00a709. Manufacturer is who is submitting, which only the form needs to ask.',
    after: 'Filters are a separate taxonomy doing a different job. They are the constraints that rule an instrument out, so they are organised by decision.',
    taxonomy: [
      { k: 'Measurement type', v: '9', note: 'Air, soil and water quality, physical properties, weather, biological and chemical agents, motion, physiology' },
      { k: 'Deployment condition', v: '5', note: 'Indoor only, outdoor only, both, harsh conditions, wearable' },
      { k: 'Power source', v: '4', note: 'Battery, AC or DC, solar, multiple' },
      { k: 'Data connectivity', v: '5', note: 'Wifi, Bluetooth, cellular, SD card, other' },
    ],
    shots: [
      { img: 'ia', alt: 'The information architecture: a sitemap with seven top-level areas, top bar, browse sensors, compare, sensor detail, submit metadata, my account and global elements, each broken down into its screens and content.', cap: 'The sitemap engineering built from. Seven top-level areas, every screen and every piece of content named.' },
      { img: 'detail', alt: 'The sensor detail page: a header with the sensor name, manufacturer and contact, a sticky row of five domain tabs, and the technical specifications beneath, grouped by measurement entity.', cap: 'The five domains as tabs. Measurement entities are grouped and marked for whether the sensor reads the value or derives it.' },
    ],
  },

  // -------------------------------------------------------------------------
  browse: {
    label: '04. Browse and Filter',
    tocIcon: 'filter',
    title: 'A filter that cannot dead-end',
    lede: [
      'The first drawer greyed out any option that would return nothing. In review someone clicked a greyed option anyway and asked what it was for.',
      'Now an option with no matches is not drawn at all. The ones left carry their count, and a group that empties goes with them.',
    ],
    decisions: [
      { t: 'It remembers where you were', d: ['Sort, query and every filter live in the URL. Scroll position and loaded cards come back with you from a detail page, so opening one sensor does not cost you ', { em: 'the shortlist you just built' }, '.'] },
      { t: 'Nothing reloads', d: 'Clicking a filter used to blink, which read as a reload every time you changed your mind. It now morphs in place against a keyed diff.' },
    ],
    pullLabel: 'Why browse is organised by what a sensor measures',
    pull: '\u201CI\u2019d look for the parameters, relative humidity, PM, CO\u2082. What property I want to study is more important.\u201D P9, field specialist',
    shots: [
      { img: 'browse', alt: 'The sensor library: a left sidebar of collapsible browse-by categories, a search field, and a column of sensor cards, each with a photograph, its manufacturer, property tags, dimensions, weight, mobility and a Compare button.', cap: 'Properties, environment, transmission, storage and power sit on the card, so the list can be scanned without opening anything.' },
      { img: 'filter', alt: 'The filter drawer: grouped filter options, each with a count of matching sensors.', cap: 'Counts on every option. The ones with nothing behind them are not drawn.' },
    ],
  },

  // -------------------------------------------------------------------------
  compare: {
    label: '05. Select and Compare',
    tocIcon: 'compare',
    title: 'Four sensors side by side, grouped by what they measure',
    lede: [
      'The same card opens a sensor and selects one for comparison. It cannot announce which mode it is in without a badge on every tile, so the mode has to be obvious from what happens when you touch it.',
    ],
    rules: [
      { t: 'The tray appears on the first pick', d: 'Not once you press Compare, so the shortlist is visible while you build it.' },
      { t: 'A fifth sensor is refused with an error', d: 'It says so. It never quietly drops one of your four.' },
      { t: 'A 64 px dead zone around the checkbox', d: ['It toggles selection and ', { em: 'never' }, ' opens the card.'] },
      { t: 'Every removal carries an Undo', d: 'In the toast, so a mis-click does not cost you the shortlist.' },
    ],
    pullLabel: 'One feature I built, demoed, and took out again',
    pull: '\u201CHide identical rows\u201D made the table shorter and the comparison worse. Four sensors agreeing on a range tells a researcher the range is standard. Hiding those rows removed the baseline.',
    img: 'compare',
    alt: 'The comparison dashboard: four sensor cards in a tray above a grouped table of measurement entities, with dashed outlines on the cells where values differ.',
    cap: 'Four sensors on technical specifications, grouped by measurement entity. The dashed cells are where they disagree.',
  },

  // -------------------------------------------------------------------------
  submit: {
    label: '06. Adding a Sensor',
    tocIcon: 'register',
    title: 'The form and the detail page ask for the same things',
    lede: [
      'I built the intake form with the detail page open beside it, section by section. Anything the form asks for that the page cannot show is data nobody will read.',
    ],
    testedLabel: 'Tested on its own, with four domain experts',
    tested: 'A think-aloud round produced eighteen recommendations in six themes. The three largest: a progress bar, dropdowns in place of open text, and definitions for the subjective terms. \u201CLow cost\u201D means different things to different researchers.',
    decisions: [
      { t: 'Save as you go', sub: 'Not all at the end', label: 'Why', body: 'A long intake you can only submit in one piece is a long intake people abandon.' },
      { t: 'Leaving asks first', sub: 'On the route and on unload', label: 'Why', body: 'It catches a half-finished form on an in-app route change and on closing the tab.' },
      { t: 'The dropdowns are real components', sub: 'Keyboard and all', label: 'Why', body: 'A custom dropdown that traps a keyboard user is worse than the select it replaced.' },
    ],
  },

  // -------------------------------------------------------------------------
  system: {
    label: '07. Handover',
    tocIcon: 'tools',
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
      { img: 'comp-rows', alt: 'The row component at three levels, station, module and sensor, each with its default, hover, selected and keyboard focus states.', cap: 'Station, module and sensor on one row component, four states each. The level is a variant, not a component of its own.' },
      { img: 'comp-spec', alt: 'Data display components: a spec row whose value wraps, a stacked spec row, and an entity card whose title wraps.', cap: 'The three things long content does, drawn out so the build does not have to discover them.' },
    ],
    accessLabel: 'The accessibility pass, run against finished flows',
    access: [
      'Every clickable card and control is reachable by keyboard, with a focus ring you can see.',
      'Focus is trapped inside the drawer, the sort popover and every dialog, and returns where it came from.',
      'Toasts are announced, and errors carry role="alert" and mark their own field invalid.',
      'Below 1024 px the browse sidebar becomes a drawer, and each comparison row stacks and carries its sensor name.',
    ],
  },

  // -------------------------------------------------------------------------
  testing: {
    label: '08. Testing',
    tocIcon: 'eye',
    title: '90.4 on the System Usability Scale, and one task at zero',
    lede: [
      'The internal team tested first, so the experts were not spending their time on typos. Then six subject matter experts, forty-five minutes each: fifteen minutes of open exploration, twenty on four set tasks, ten on feedback and the SUS questionnaire.',
      'Individual scores ran from 85 to 100. A Grade A starts at 80.3. The average system scores 68.',
    ],
    stats: [
      { icon: 'eye', v: '90.4', k: 'Average SUS score, Grade A' },
      { icon: 'compare', v: '68', k: 'Industry average, for comparison' },
      { icon: 'users', v: '6', k: 'Panelists, scoring 85 to 100' },
      { icon: 'clock', v: '45', k: 'Minutes per session' },
    ],
    // `done` out of `panel`, drawn as a row of dots rather than as a
    // percentage: the panel is six people, and "0 of 6" is a harder and more
    // honest figure than "0%". Three tasks at six and one at nought is the
    // finding, and the dots say it before the sentence does.
    panel: 6,
    tasks: [
      {
        t: 'Find a sensor',
        done: 6,
        d: 'Indoor relative humidity, under $500, minimal participant interaction.',
        quote: '\u201CThe filters are really good. I really like this.\u201D',
      },
      {
        t: 'Vet it in detail',
        done: 6,
        d: 'Maintenance, quality grade, indoor suitability. People looked for \u201Cindoor\u201D in the tabs. It was in the header.',
        quote: '\u201CI\u2019m not quite sure what reference range means. Is it for operation, or for what\u2019s healthy or not?\u201D',
        who: 'P7, researcher',
      },
      {
        t: 'Compare three sensors',
        done: 6,
        d: 'Side by side. They asked for sensor images and clickable links in that view.',
        quote: '\u201CA cart off to the side showing what I\u2019ve selected, that would be useful.\u201D',
        who: 'P5',
      },
      {
        t: 'Contribute missing data',
        done: 0,
        d: 'Adding a transmission frequency to an entry already in the catalogue.',
        quote: '\u201CI never saw that until you told me. Make it more prominent.\u201D',
      },
    ],
    strengthsLabel: 'What held up',
    strengths: [
      'Every participant praised the visual design without being asked about it.',
      'Filtering was intuitive enough that nobody needed it explained.',
      'Side-by-side comparison worked, which was the riskiest thing in the build.',
      '\u201CIt looks really clear. It doesn\u2019t feel overwhelming, even though I\u2019m not super familiar with this space.\u201D P2, PhD student, on the mid-fi prototype.',
    ],
  },

  // -------------------------------------------------------------------------
  redesign: {
    label: '09. The Redesign',
    tocIcon: 'layers',
    title: 'Contribution moved out of the top bar and onto the page',
    lede: [
      [
        'The zero changed the product. Both halves of the old route were wrong: the control was invisible, and it was the wrong control. Somebody who spots one missing field does not want ',
        { em: 'a blank intake form' },
        '.',
      ],
    ],
    pullLabel: 'What the panel said about the old route',
    pull: '\u201CI\u2019ve had 100% of people not see that button.\u201D P8, principal investigator',
    swap: [
      {
        label: 'Tested, Nov 2025',
        t: 'Submit, in the top bar',
        stat: '0%',
        d: 'One route, global, leading to an empty form. Six of six participants walked past it.',
        fail: true,
      },
      {
        label: 'Now',
        t: 'Contribute, on the sensor',
        stat: '2 routes',
        d: 'A prompt at the foot of every detail page and a Community tab, both where the gap gets noticed.',
      },
    ],
    changes: [
      { t: 'A Community tab on every sensor', d: 'Field notes from people who have run the instrument, held apart from the verified specifications and labelled unverified.' },
      { t: 'A contribute prompt at the foot of the page', d: 'It takes corrections and single fields, not only whole new sensors.' },
      { t: 'Measured, derived, or primary', d: 'Whether the sensor reads a value or calculates it. Two panelists asked for this unprompted.' },
      { t: 'The components inside the instrument', d: 'Component, version and firmware. Panelists wanted the brains of a PM sensor before trusting it.' },
    ],
    img: 'community',
    alt: 'The redesigned sensor detail page: a Community tab holding dated field notes from named contributors, a share-your-experience box, and a Contribute bar at the foot of the page.',
    cap: 'The Community tab and the contribute bar, both added after testing. The banner says in plain words that this content is not manufacturer-verified.',
  },

  // -------------------------------------------------------------------------
  booth: {
    label: '10. The Public Demo',
    tocIcon: 'crowd',
    title: 'ASIC 2026, Los Angeles',
    lede: [
      'In May 2026 the library went to the Air Sensors International Conference. I gave a lightning talk, presented a poster, and ran the prototype on a laptop for anybody who wanted to try it.',
      'It was also a research round. Everyone tested so far would read the catalogue. Nobody had asked the people whose instruments it describes whether they would fill it in.',
    ],
    asks: [
      { icon: 'question', t: 'What do you do today?', note: 'Current practice', d: 'How a sensor gets documented now, and the worst part of it.' },
      { icon: 'compare', t: 'What would you hold back?', note: 'Sharing boundaries', d: 'Which fields they would publish, which they would keep, and why.' },
      { icon: 'context', t: 'What would earn your trust?', note: 'Barriers', d: 'What would have to be true about who runs it and who controls the data.' },
    ],
    note: 'Thirty minutes each, consented and anonymised, with a standing promise that no proprietary product information leaves the study.',
    statusLabel: 'Where this round stands',
    status: 'The interviews are recorded. The analysis is not written up, so there are no findings here yet, and folding them into the panel numbers would misrepresent both.',
  },

  // -------------------------------------------------------------------------
  open: {
    label: '11. Where It Stands',
    tocIcon: 'target',
    title: 'Running internally, not yet open to outside researchers',
    lede: [
      'The library is built and running as internal software for the project team and its collaborators. The design is with engineering, and the process behind it is written up as a paper.',
    ],
    // `Specs` gives the value column little room, so these stay one word.
    status: [
      { k: 'Status', v: 'Internal', note: 'Running for the project team and its collaborators, not yet open to outside researchers' },
      { k: 'Handover', v: 'Done', note: 'Component library and interaction contract with engineering' },
      { k: 'Paper', v: 'First author', note: '\u201CDesigning and Evaluating a Sensor Library for Translational Exposure Health: A User-Centered Approach\u201D' },
    ],
  },
}

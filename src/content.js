// ---------------------------------------------------------------------------
// ALL COPY LIVES HERE. Edit the words; the layout reflows on its own.
// Constraints: headline is exactly 3 lines, sub is exactly 2.
// ---------------------------------------------------------------------------

export const content = {
  // The name rendered as the multi-colour sparkle field, one entry per line.
  nameLines: ['URVI', 'VARMA'],
  nameRoman: 'Urvi Varma',
  logo: 'UV',

  // Work is the only one that is a section of the landing page; the rest are
  // their own routes. See DESIGN.md §7.1.
  nav: [
    { label: 'Work', href: '/#work' },
    { label: 'About', href: '/about' },
    { label: 'Photography', href: '/photography' },
    { label: 'Contact', href: '/contact' },
  ],

  // The site-wide notice above every page. Set it to null to take the bar
  // down; Banner.jsx renders nothing without it, and --banner-h collapses to
  // zero on its own so every `100svh - --banner-h` follows. Taken down
  // 2026-12-28 and put back up in black on 2026-12-29.
  banner:
    'This site is under construction, please bear with me as I update it. Meanwhile feel free to look around, most of the projects are in here!',

  // The landing page's one section heading. It was "Selected work" until
  // 2026-09-20: everything Urvi has made is on the page, so "selected" was
  // claiming a curation that is not happening.
  workTitle: 'Work',

  // Small tracked label above the headline. Parts joined by a dimmed middot.
  eyebrow: ['Product Design', 'Research', 'Strategy'],

  // Exactly three lines. Display serif, deep blue. `it` = italic line.
  // WIDTH BUDGET: each line must fit the copy column unbroken. At the largest
  // step that is 660px at 68px type, roughly 20 characters. A longer line
  // silently wraps and the three-line composition breaks. Measure before
  // committing new wording; see DESIGN.md §9.8.
  headline: [
    { text: 'Turning complex' },
    { text: 'challenges into' },
    { text: 'intuitive experiences.', it: true },
  ],

  // Sub-headline. One sentence; it wraps naturally within the copy column.
  sub: [
    'I translate hard data and human behavior into interfaces that actually make sense to use.',
  ],

  // Real copy is in, so the placeholder note is hidden.
  phNote: null,

  // A name and one sentence. It was the name block for the 3D object field,
  // which sat inside the scene as if it were a fifteenth object, so it had to
  // stay as short as a label. Those pages were deleted on 2026-12-29; this is
  // kept because the copy is good and short, and nothing else holds a one-line
  // version of it. Nothing reads it today.
  field: {
    name: 'Urvi Varma',
    bio: 'Product designer trained as an architect, working across research instruments, public services and the systems behind them.',
  },

  // The symbol grid landing page. Read by src/components/Marks.jsx.
  // `items` is reading order across the grid: `sym` keys into src/symbols.js,
  // `slug` is the /work/ route, `label` is what the hover reveals.
  //
  // LABELS ARE NOT THE PROJECT TITLES. They are short on purpose: the label
  // sits under a 132px mark in a four-column grid, so anything past about
  // three words wraps to three lines and shoves the row below it. Keep them
  // under 28 characters. The full title is on the project page.
  marks: {
    name: 'Urvi Varma',
    // Two blocks, not one. `role` is the titles, set bolder; `blurb` is the
    // sentence under it. They sit beside the name rather than above the
    // grid. THE PIPES ARE A SEPARATOR, NOT PUNCTUATION: Marks.jsx splits on
    // ` | ` and sets one title per line, which is how the frame has it. Add
    // a fourth title the same way; do not add a line break. §13.10.
    role: 'Product Designer | UX Researcher | Design Strategist',
    blurb: 'Working across research instruments, public services and the systems behind them.',
    // The row under the name, as the reference has it.
    footLeft: 'recent work',
    footRight: 'view all',
    // `tint` is the colour the mark takes on hover, named rather than spelled:
    // the hex lives in global.css with the rest of the palette. Chosen so no
    // two marks that touch, across or down, take the same one.
    items: [
      { sym: 'station-navigator', slug: 'smarter-station-navigator', label: 'Sensor Station Navigator', tint: 'violet' },
      { sym: 'sensor-library', slug: 'smarter-sensor-library', label: 'Sensor Library', tint: 'orange' },
      { sym: 'process-map', slug: 'smarter-ehie-process-map', label: 'Research Data Workflow', tint: 'green' },
      { sym: 'guide-search', slug: 'search-experience-for-guide', label: 'Search for Guide', tint: 'pink' },
      { sym: 'adhd-codesign', slug: 'co-design-with-students-with-adhd', label: 'Co-Design for ADHD', tint: 'amber' },
      { sym: 'filling-cabinets', slug: 'filling-cabinets-to-fingertips', label: 'Cabinets to Fingertips', tint: 'green' },
      { sym: 'peacepath', slug: 'ux-research-and-design-with-ai', label: 'PeacePath', tint: 'orange' },
      { sym: 'campus-navigation', slug: 'navigating-campus-spaces', label: 'Navigating Campus', tint: 'amber' },
      { sym: 'intuit-tools', slug: 'employee-tool-use-at-intuit', label: 'Employee Tool Use', tint: 'violet' },
      { sym: 'elderease', slug: 'elderease', label: 'ElderEase', tint: 'green' },
      { sym: 'ngma-staircase', slug: 'website-redesign-for-ngma-mumbai', label: 'NGMA Mumbai', tint: 'pink' },
      { sym: 'sugar-rush', slug: 'branding-for-sugar-rush', label: 'Sugar Rush', tint: 'orange' },
    ],
  },

  // Dotted pills inside the copy column, under the sub copy.
  credentials: [
    'Product Designer II, University of Utah',
    'Previously at Intuit',
    'MS HCI, University of Maryland',
  ],

}

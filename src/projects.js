// Every word on a work card lives here. See DESIGN.md §4.5 and §8.2.
//
// EVERY CARD LEADS WITH WHAT THE WORK ACHIEVED. `outcome` is that sentence, in
// words, and it is the point of the card. Urvi asked for impact rather than a
// pair of numbers (2026-09-20). `metrics` is optional and only ever carries
// figures the case study actually measured:
//
//   Filling Cabinets  outcome + metrics    tctd.js outcomes: "Result: Staff could
//                                          use the system on day one...", 78%, ~70%
//   Guide Part 1      outcome only         guide1.js sprint goals + users, mid-project,
//                                          nothing measured yet
//   Guide Part 2      outcome only         guide2.js testing roster, views, future
//   NGMA              outcome + live link  ngma.js overview, cohesion, outro prototype
//   SMARTER library   outcome + metrics    smarterLib.js §08 and §09: SUS 90.4 from the
//                                          expert panel, 0% on the Contribute task
//   SMARTER nav       outcome only         not yet tested with users
//   SMARTER EHIE      outcome only         not yet tested with users
//
// An earlier version put "8 users interviewed / 5 sprints" on the Guide cards.
// Those measure effort, not impact, and were cut for that reason.
//
// TAGS on the four projects with case studies are drawn from those case
// studies. Tags marked PLACEHOLDER are inferred from the title and description
// alone, because the project has no case study yet. Replace them when it does.
export const categories = [
  {
    id: 'product-design',
    label: 'Product Design',
    projects: [
      // The three SMARTER case studies. They were one empty `smarter-project`
      // card until 2026-09-20; they are three separate projects rather than
      // parts of one, because they share a product and nothing else: a
      // navigation component, a design system, and a process map are three
      // different kinds of work. `note` groups them in the UI instead.
      //
      // None of the three carries `metrics`. Nothing has been tested with
      // users yet, so every figure would be invented. See the rule at the top
      // of this file.
      {
        slug: 'smarter-station-navigator',
        title: 'Making a Sensor Station Navigable',
        note: 'SMARTER',
        desc: 'Turned a navigation card nobody could read into a component that says what every click will do. Three levels, one selection model, legible in greyscale and from the keyboard.',
        tags: ['Design systems', 'Information architecture', 'Accessibility'],
        outcome:
          'A detail page built for one sensor had to hold stations, modules and the sensors inside them. The navigator holds all three under one rule: it picks what you are viewing, the tabs pick which aspect. Handed to engineering with an interaction contract.',
      },
      {
        slug: 'smarter-sensor-library',
        title: 'A Library You Can Compare Sensors In',
        note: 'SMARTER',
        desc: 'Ninety sensors, and a researcher who has to pick four. Browse, filter and compare, built on one component library and a filter that never dead-ends.',
        tags: ['Information architecture', 'Usability testing', 'Design systems'],
        outcome:
          'Requirements out of six role-based interviews, then information architecture, design and four rounds of testing. A six-person expert panel scored it 90.4 on the System Usability Scale. The one task nobody completed set the redesign, and the library demoed at ASIC 2026 in Los Angeles.',
        // The only SMARTER project with figures, because it is the only one
        // that has been tested. 90.4 is the expert panel's mean SUS; see
        // smarterLib.js §08. The 0% on Contribute is real and stays, and it
        // is now the hinge of the study rather than a footnote: §09 is the
        // redesign it forced.
      },
      {
        slug: 'smarter-ehie-process-map',
        title: 'Mapping a Research Data Workflow',
        note: 'SMARTER',
        desc: 'Turned two meeting transcripts and a tentative swimlane into nine diagrams the team could finally argue with precisely, and shipped the six open questions alongside them.',
        tags: ['Service design', 'Process mapping', 'Stakeholder alignment'],
        outcome:
          'Two transcripts, one tentative swimlane, and a team that disagreed on what follows a study\'s conception. Nine diagrams built from the transcripts settled part of the workflow and named the six questions still open.',
      },
      // GUIDE IS ONE PROJECT WITH TWO PARTS, not two projects. It was two
      // cards until 2026-12-29, when Urvi asked for "one project, once you
      // enter it, there should be two tabs for part 1 and part 2".
      //
      // So `parts` is what makes the difference: a project that has one
      // shows a single card in the grid and a tabbed page behind it, and
      // the part marked `default: true` is the one that opens. Part 2 is
      // the default because it is the later work and the one Urvi shows
      // first. Each part keeps its own slug, so /work/<part slug> is still
      // a live URL and opens the page on that tab.
      //
      // The card's own words are the project's, not either part's. They
      // have to cover both, which is why the outcome names the pivot: a
      // card that described only the search architecture would be a card
      // for Part 1 standing in front of both.
      {
        slug: 'search-experience-for-guide',
        title: 'Building a Robust Search Experience',
        // The product sits on the eyebrow line, so the title is the work
        // itself. Urvi's call, 2026-09-20.
        context: 'Guide App',
        desc: 'Designing search for a learning platform, twice: once for the B2B training library it began as, and again after it became a mental health product.',
        tags: ['0 to 1 design', 'Search', 'Usability testing'],
        outcome:
          'Guide\'s training library had outgrown any way of searching it, and interviews with eight HR leads, business owners and employees set the information architecture. The product then pivoted to mental health, and testing with ten therapists, patients and a clinical expert produced My Guide, one place showing what was assigned and what was watched.',
        parts: [
          {
            slug: 'search-experience-for-guide',
            label: 'Part 1',
            title: 'The B2B training library',
          },
          {
            slug: 'search-experience-for-guide-2',
            label: 'Part 2',
            title: 'After the pivot to mental health',
            default: true,
          },
        ],
      },
      {
        slug: 'co-design-with-students-with-adhd',
        title: 'Co-Designing with Graduate Students with ADHD',
        desc: 'An in-depth look at a participatory UX research journey.',
        tags: ['Participatory design', 'Accessibility'], // PLACEHOLDER
      },
      {
        slug: 'filling-cabinets-to-fingertips',
        title: 'Filling Cabinets to Fingertips',
        context: 'Hospital patient management',
        desc: "Digitizing a 40-year-old paper-based patient management system in a public hospital's specialty clinic.",
        tags: ['Service design', 'Healthcare', 'Field research'],
        outcome:
          'A specialty department seeing 80 to 120 patients a day ran on paper records unchanged since the 1980s. Replacing them added no time to a consultation, which was the clinicians\' one condition, and staff needed no training.',
        metrics: [
          { value: '78%', label: 'Faster record retrieval' },
          { value: '~70%', label: 'Less repeat history-taking' },
        ],
      },
    ],
  },
  {
    id: 'visual-design',
    label: 'Visual Design',
    projects: [
      {
        slug: 'website-redesign-for-ngma-mumbai',
        title: 'Redesigning the National Gallery of Modern Art Website',
        context: 'NGMA Mumbai',
        desc: 'Exploring chaos to calm.',
        tags: ['Web redesign', 'Visual identity', 'Motion'],
        outcome:
          'The National Gallery of Modern Art needed a site as calm as its building. The gallery\'s own staircase became the organising motif for colour, typography and motion across a full clickable prototype.',
        // ngma.js outro: "Full Prototype Here"
        live: { label: 'View prototype', href: 'https://tinyurl.com/mrxm99fh' },
      },
      {
        slug: 'branding-for-sugar-rush',
        title: 'Branding for Sugar Rush',
        desc: 'A bakery in Mumbai.',
        tags: ['Branding', 'Identity'], // PLACEHOLDER
      },
    ],
  },
  {
    id: 'ux-research',
    label: 'UX Research',
    projects: [
      {
        slug: 'ux-research-and-design-with-ai',
        title: 'PeacePath: AI Augmented Research and Design',
        desc: 'Navigate with ease, find peace in every step.',
        tags: ['AI-augmented', 'Mixed methods'], // PLACEHOLDER
      },
      {
        slug: 'navigating-campus-spaces',
        title: 'Navigating Campus Spaces',
        desc: 'Understanding the iSchool student experience.',
        tags: ['Wayfinding', 'Field research'], // PLACEHOLDER
      },
      {
        // title is a placeholder, rename freely
        slug: 'employee-tool-use-at-intuit',
        title: 'Mapping Employee Tool Use at Intuit',
        tags: ['Internal tools', 'Research ops'], // PLACEHOLDER
      },
      {
        slug: 'elderease',
        title: 'ElderEase',
        desc: 'Where compassion meets cutting-edge convenience.',
        tags: ['Service design', 'Older adults'], // PLACEHOLDER
      },
    ],
  },
]

export const projects = categories.flatMap((c) =>
  c.projects.map((p) => ({ ...p, category: c.label })),
)

export const getProject = (slug) => projects.find((p) => p.slug === slug)

/**
 * The project a slug belongs to, whether the slug is the project's own or
 * one of its parts, plus which part was asked for.
 *
 * `/work/search-experience-for-guide-2` has no project of its own any more
 * (Guide is one card with two tabs). Without this it would fall through to
 * the not-found stub, and every link to Part 2 that exists in the world
 * would break. Instead it finds Guide and reports that Part 2 is the tab to
 * open.
 *
 * Returns `{ project, part }`, where `part` is null for a project with no
 * parts and for a project's own slug when no part is named.
 */
export const resolveProject = (slug) => {
  const own = getProject(slug)
  if (own) return { project: own, part: own.parts?.find((x) => x.default) ?? null }

  for (const project of projects) {
    const part = project.parts?.find((x) => x.slug === slug)
    if (part) return { project, part }
  }
  return { project: undefined, part: null }
}

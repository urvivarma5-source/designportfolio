// ---------------------------------------------------------------------------
// ALL COPY FOR "NAVIGATING CAMPUS SPACES". Layout is in CampusPage.jsx;
// nothing below is styling. See DESIGN.md §11g.
//
// SOURCE. Every word, figure and quote traces to Urvi's own Figma export,
// `Space Exploration.pdf` (one frame, 1805 x 25993pt, read 2026-12-30). The
// page reproduces that document's content and order. It does not reproduce
// its styling: the export is set in its own type at its own colours, and this
// site has four typefaces and one palette. See DESIGN.md §2.2 and §2.1.
//
// WHOSE WORK. Urvi was Lead Researcher and Writer on a team of six. The
// interviews, the survey and the synthesis are the work this page can claim
// in the first person. The wireframed concepts in §08 to §11 are the team's,
// so they are "we". Do not collapse the two; §02's cards say which is which.
//
// FIGURES ARE TRANSCRIBED, not rounded. 64.2% and 66% are the export's own
// numbers and keep their decimals. The snack pie in the export labels three
// slices (41, 37, 11) and leaves a fourth unlabelled next to a 4%
// unspecified; the fourth is not given a number here, because reading one
// off a pie would be inventing it.
//
// PRIVACY. The three Testudo screenshots in the export are captures of a live
// student record and showed a name, a UID and a residency classification.
// Those fields are painted out of the pixels by tools/redact_png.mjs before
// the webp is made, so the published asset does not carry them. The captions
// say so. See DESIGN.md §14c. Never republish from the raw PDF crop.
//
// VOICE. Plain declarative sentences. No em dashes. No "X, not Y" pairs, no
// paradoxes, no process narration for its own sake. State the finding, then
// what it meant, and stop.
//
// TYPOS IN THE SOURCE are corrected silently where they are plainly slips
// ("UNDEGRAD", "Nospace", "nagivage", "team team"). Wording is not otherwise
// changed. Persona bios are rewritten only to drop pronouns, per the repo's
// pronoun rule; no fact in them is altered.
// ---------------------------------------------------------------------------

export const campus = {
  slug: 'navigating-campus-spaces',

  hero: {
    title: 'Navigating Campus Spaces',
    sub: [
      'Information School undergraduates cross a 1,300 acre campus every day for class, study, food and company. I led the research into what that actually costs them, and the team turned it into two concepts. Two thirds would not walk more than ',
      { em: '10 minutes' },
      ' for a meal.',
    ],
  },

  stats: [
    { icon: 'problem', v: '64.2%', k: 'Had no in-building food, or only a vending machine' },
    { icon: 'clock', v: '66%', k: 'Would not travel over 10 minutes to eat' },
    { icon: 'hierarchy', v: '75%', k: 'Had classes in Hornbake, the most used building' },
    { icon: 'users', v: '53', k: 'Survey respondents, on top of 8 interviews' },
  ],

  metas: [
    { icon: 'role', title: 'My Role', v: ['Lead Researcher,\n', { em: 'and the writing' }] },
    { icon: 'context', title: 'Team', v: 'Six of us: two researchers,\ntwo designers, two generalists' },
    { icon: 'clock', title: 'Duration', v: '4 months, September to December' },
    { icon: 'gears', title: 'Methods', v: 'Interviews, survey, affinity mapping, physical modelling, concept wireframes' },
  ],

  // -------------------------------------------------------------------------
  challenge: {
    label: '01. The Problem',
    tocIcon: 'problem',
    title: 'A campus nobody had measured from a student\u2019s feet',
    lede: [
      'Information School undergraduates move between buildings all day for class, study, meals and company. The college had a record of where its classrooms were. What those crossings cost, which spaces students actually chose, and why, was undocumented.',
      'Nothing in the course registration system accounts for the walk between two rooms. A schedule that looks clean on screen can put fifteen minutes of walking into a ten minute gap.',
    ],
    pullLabel: 'Interview participant P07',
    pull: 'I feel like I\u2019m always rushing between classes in different buildings. There\u2019s no consideration for travel time when they schedule back-to-back classes.',
    photoAlt: 'Three photographs of the team: a brainstorming session at a table, the six of us with our advisor, and the wall of printed affinity notes on review day.',
    photoCap: 'Left to right: a working session, the team with our advisor, and wall walk day, when the affinity notes went up for the whole group to read.',
  },

  // -------------------------------------------------------------------------
  process: {
    label: '02. How We Ran It',
    tocIcon: 'methods',
    title: 'Eight interviews, then 53 surveys to check them',
    lede: [
      'I planned the study and ran the qualitative half. The interviews told us what was going on; the survey told us how common it was. Neither would have been enough alone, because eight people can describe a problem convincingly and still be eight unusual people.',
    ],
    steps: [
      {
        t: 'Planning',
        d: 'I set the mixed-methods design with the team. Interviews to understand the experience, a survey to test whether the patterns held across the programme, and interpretation sessions to agree what we had heard.',
      },
      {
        t: 'Interviews',
        d: 'Eight semi-structured interviews with Information School undergraduates, covering daily routines, movement between locations, and what each space had to offer for studying, socialising and eating.',
      },
      {
        t: 'Survey',
        d: 'Fifty-three undergraduates over two weeks. Building preferences for classes, study space choices, how social space was used, and dining habits.',
      },
      {
        t: 'Synthesis',
        d: 'After every interview the team held an interpretation session: the interviewer read out what they had heard, everyone asked questions, and we recorded the notes that became the affinity wall.',
      },
    ],
  },

  // -------------------------------------------------------------------------
  insights: {
    label: '03. What The Interviews Said',
    tocIcon: 'annotate',
    title: 'Four findings the affinity wall kept returning to',
    lede: [
      'The notes clustered into four groups. Each one is given here with the line from the transcript that carries it best.',
    ],
    items: [
      {
        icon: 'users',
        t: 'Accessibility is uneven, building by building',
        d: 'Campus spaces have to work for students from every background before they can work for anyone. Several buildings do not.',
        quote: 'A lot of classrooms aren\u2019t accessible for people who need that. For example, some spaces don\u2019t even have basic ramps, and some of the buttons don\u2019t work.',
        who: 'P01',
      },
      {
        icon: 'problem',
        t: 'Food is too far, too dear, or has nowhere to sit',
        d: 'Students want affordable food near where they have class, with enough seats and a microwave. Where the food exists the seating often does not.',
        quote: 'Math building food court does not have enough seating area, so we take food and go to a different place like HBK.',
        who: 'P02',
      },
      {
        icon: 'crowd',
        t: 'Convenience and quiet are what keep students on campus',
        d: 'Students stay on campus in places that are easy to reach, support whatever they are doing after class, and are not crowded.',
        quote: 'I went to SPH a lot because I just like how it\u2019s an open setting, and it has a nice gym, and there were not many people.',
        who: 'P01',
      },
      {
        icon: 'search',
        t: 'Finding the room is harder than finding the building',
        d: 'Getting to the right building is one problem. Finding the right room inside it is a separate one, and it is the one that makes people late.',
        quote: 'The harder part mostly for me was to find where the classes were in the buildings when I first came here. I\u2019ve gone late more than once.',
        who: 'P08',
      },
    ],
  },

  // -------------------------------------------------------------------------
  personas: {
    label: '04. Who We Designed For',
    tocIcon: 'role',
    title: 'Two students who use the same campus differently',
    lede: [
      'The interviews split cleanly along one line: whether you live near campus or commute to it. Everything else followed from that, so the two personas are built on it.',
    ],
    items: [
      {
        name: 'Kai',
        kind: 'The Social Scholar',
        role: 'Student, University of Maryland',
        facts: [
          { k: 'Age', v: '21' },
          { k: 'Location', v: 'College Park, MD' },
        ],
        bio: 'An upperclassman in Information Science who thrives on campus connection, juggling a packed schedule of classes, study sessions and social activities. Kai is in their element on finding the right spot: good light, room to spread out, and the right temperature. Academics matter, but the real strength here is building connections with other students and with the campus community.',
        goalsLabel: 'Goals',
        goals: [
          'Flexible spaces that move easily from solo study to group work',
          'Comfort and modern amenities in learning spaces',
          'Dietary consciousness in every meal choice',
          'A balance of indoor and outdoor campus time',
        ],
        challengesLabel: 'Challenges',
        challenges: [
          'Getting between distant classes with unclear building directions',
          'Few food options that match dietary needs',
          'Scarce charging points for devices',
          'Ongoing construction disruption',
        ],
        quote: 'Location trumps professor when I\u2019m picking classes, and with all the campus chaos, I need my study spaces to feel organised and safe.',
      },
      {
        name: 'Tony',
        kind: 'The Strategic Commuter',
        role: 'Student, University of Maryland',
        facts: [
          { k: 'Age', v: '19' },
          { k: 'Location', v: 'Arlington, VA' },
        ],
        bio: 'An upperclassman in Information Science optimising every hour on campus. Living off campus, the commute runs from a comfortable 30 minutes to a 90 minute haul. Tony has the art of a productive campus visit worked out, and is always hunting the right parking spot and an efficient place to work.',
        goalsLabel: 'Goals',
        goals: [
          'Clean, accessible spaces near parking',
          'Strategic about food costs and meal planning',
          'Safety and convenience above everything',
          'Both quiet and collaborative study options',
        ],
        challengesLabel: 'Challenges',
        challenges: [
          'Limited study space availability',
          'A difficult parking situation',
          'Accessibility in older buildings',
          'Working out which areas belong to the Information School',
        ],
        quote: 'I need to make every minute on campus count. Finding the right space to work between classes is crucial, but navigating this mixed-use campus is a real challenge.',
      },
    ],
  },

  // -------------------------------------------------------------------------
  survey: {
    label: '05. What 53 Students Said',
    tocIcon: 'statistician',
    title: 'The same three buildings, for four different reasons',
    lede: [
      'Fifty-three Information School undergraduates answered over two weeks. The survey asked where they go for lessons, study, leisure and food, which of those places they like, and what makes the difference.',
      'Percentages are of all 53 respondents. Questions allowed more than one answer, so the columns in each group do not sum to 100.',
    ],
    whoLabel: 'Who answered',
    who: [
      { k: 'Year 3, Junior', v: 24 },
      { k: 'Year 4, Senior', v: 22 },
      { k: 'Year 1, Freshman', v: 3 },
      { k: 'Year 2, Sophomore', v: 3 },
    ],
    majorLabel: 'Major',
    major: [
      { k: 'Information Science', v: 45 },
      { k: 'Social Data Science', v: 3 },
      { k: 'Technology and Information Design', v: 3 },
      { k: 'Undecided', v: 3 },
    ],
    groups: [
      {
        t: 'Lessons',
        icon: 'book',
        bars: [
          { k: 'Hornbake', v: 75 },
          { k: 'Edward St. John', v: 23 },
          { k: 'Tawes', v: 21 },
          { k: 'Iribe', v: 7 },
        ],
        barsLabel: 'Where classes are',
        fav: 'Edward St. John 46%, Hornbake 15%, Iribe 13%',
        least: 'Atlantic, Tawes, Key Scott',
        good: [
          'A modern building that is pleasant to be in',
          'Bright, with natural light and windows',
          'Classrooms close to one another',
          'Spacious classrooms',
          'Somewhere outside to study afterwards',
        ],
        bad: [
          'An old building',
          'Dim, enclosed rooms with no windows',
          'Classrooms far apart',
          'Cramped classrooms',
          'Nowhere outside to study afterwards',
        ],
      },
      {
        t: 'Studying',
        icon: 'layers',
        bars: [
          { k: 'Hornbake', v: 42 },
          { k: 'McKeldin', v: 36 },
          { k: 'Edward St. John', v: 34 },
        ],
        barsLabel: 'Where studying happens',
        fav: 'McKeldin 28%, Hornbake 21%, own room and Edward St. John 7% each',
        least: 'Edward St. John, Hornbake, McKeldin',
        good: [
          'Quiet, or with background noise, depending on the person',
          'Close to classrooms and the rest of campus',
          'Enough desk space',
          'Power outlets that exist and can be reached',
        ],
        bad: ['Noisy', 'Crowded', 'Cramped', 'No power outlets'],
      },
      {
        t: 'Leisure',
        icon: 'crowd',
        bars: [
          { k: 'Stamp Student Union', v: 28 },
          { k: 'Home', v: 21 },
          { k: 'McKeldin', v: 15 },
        ],
        barsLabel: 'Where students spend free time',
        fav: 'Stamp 21%, outdoor spaces 21%, McKeldin Library 11%',
        least: 'Libraries and Hornbake, Edward St. John and McKeldin Mall, Stamp',
        good: [
          'One space that carries several purposes: study, eat, relax, socialise',
          'Fresh air, for anywhere outdoors',
        ],
        bad: [
          'Having to keep the noise down',
          'Too noisy',
          'No room for a large group',
          'Too crowded',
        ],
      },
      {
        t: 'Dining',
        icon: 'target',
        bars: [
          { k: 'Stamp food court', v: 64 },
          { k: 'Brought from home', v: 49 },
          { k: 'South Campus Dining Hall', v: 30 },
        ],
        barsLabel: 'Where meals come from',
        fav: null,
        least: null,
        good: null,
        bad: null,
        asks: [
          'Healthier food, of better quality',
          'More seats in the dining areas that already exist',
          'More places, serving a wider variety',
          'Less distance between classrooms and food',
        ],
        asksLabel: 'What students asked the school for',
      },
    ],
    // `Specs` reads k as the label, v as the figure and note as the prose.
    diningFacts: [
      { k: 'In-building food', v: '64.2%', note: 'Have none at all, or only a vending machine' },
      { k: 'Willing to walk', v: '66%', note: 'Will travel no more than 10 minutes to reach food on campus' },
      { k: 'Snacks', v: '41%', note: 'Buy them on campus, against 37% who bring them from home and 11% who do neither' },
    ],
  },

  // -------------------------------------------------------------------------
  model: {
    label: '06. The Undergrad Footprint',
    tocIcon: 'diagram',
    title: 'Everything the cohort does, pinned to one map',
    lede: [
      'The survey gave us counts. It did not show how the counts sat together in space, so we built a physical model: one campus map, every reported activity pinned to where it happens, colour coded by what it is.',
      'Reading it, the clustering is the finding. Classes, study and work pile into a narrow band of buildings, and meals and parking sit outside it. The walk between the two is the gap the concepts in the rest of this study try to close.',
    ],
    alt: 'A printed campus map titled Info College: Undergrad Footprint, with coloured pins for classes, social interaction, meals, parking, group and individual study, and on-campus work, surrounded by annotated panels.',
    cap: 'The model as it was presented. The panels around the map hold the issues that came up at a building scale rather than a campus one: furniture design, power outlets, ventilation, overcrowded classrooms, distractions in classrooms, and sightlines in large halls.',
  },

  // -------------------------------------------------------------------------
  visioning: {
    label: '07. From Themes To Visions',
    tocIcon: 'strategies',
    title: 'Three futures, drawn before anything was designed',
    lede: [
      'The team pulled the themes out of the affinity diagram and the personas, then mapped the arrows between them, so a need in one cluster could be traced to a consequence in another. Three storyboards came out of that.',
    ],
    visions: [
      {
        t: 'The freshman who cannot find the room',
        d: 'A first-year arrives for a class in an unfamiliar building and cannot work out where the room is. This became the wayfinding thread.',
      },
      {
        t: 'A finder app for the campus',
        d: 'One place to search campus spaces by what you want to do there. This became the Find a Space concept in §09.',
      },
      {
        t: 'Change the campus itself',
        d: 'Shorten the distances between classes and improve the meal options directly. This one is kept here deliberately. Some of what the research turned up is answered by a building, and no app would have fixed it.',
      },
    ],
    boardAlt: 'Two photographs of whiteboards covered in sticky notes and arrows from the visioning session.',
    boardCap: 'The themes and the arrows between them, before they were tidied.',
    mapAlt: 'A visioning diagram with four clusters: inclusivity, easy location and space; furniture and environment; relaxing and dining spaces; seating.',
    mapCap: 'The four clusters the session settled on. Everything designed afterwards sits under one of them.',
  },

  // -------------------------------------------------------------------------
  registration: {
    label: '08. Registration That Counts The Walk',
    tocIcon: 'clock',
    title: 'Putting travel time into the schedule, before it is booked',
    lede: [
      'P07\u2019s complaint is an unintended consequence of how registration works. The system generates schedules without any model of where the rooms are, so a student can book two classes a fifteen minute walk apart with ten minutes between them and find out in week one.',
      'The users are every student registering each term. The first concept adds the missing information at the moment the choice is made.',
    ],
    swap: [
      {
        label: 'As is',
        t: 'The schedule is a list of times',
        fail: true,
        d: 'Registration shows courses, sections and times. Nothing on the screen says where the rooms are or how far apart they sit, so the walk is discovered after the term starts.',
      },
      {
        label: 'To be',
        t: 'The schedule is a list of times and distances',
        d: 'The same screen carries a campus map of the selected classes, walking time between them, and a warning when the gap will not cover the walk.',
      },
    ],
    findingsLabel: 'What the research said about this',
    findings: [
      'Students prefer back-to-back classes in the same building or a nearby one, to cut transit time.',
      'Long walks between distant classes cause fatigue, and the fatigue costs them academically.',
    ],
    features: [
      {
        t: 'Interactive map view',
        d: 'The selected classes are drawn on a campus map, with the route between them, so spacing is visible rather than inferred.',
      },
      {
        t: 'In-line travel time warnings',
        d: 'A warning appears when selected courses sit 10 or more minutes of walking apart. It names the buildings and the total transit time, and suggests looking at closer sections.',
      },
      {
        t: 'Positive confirmation',
        d: 'When the buildings are under five minutes apart the screen says so, and quantifies it. A schedule that works should be confirmed as clearly as one that does not.',
      },
    ],
    asIsAlt: 'The current Testudo registration screen: a list of three courses with sections, credits and times, above an empty weekly grid. The student name, UID and residency classification are painted out.',
    asIsCap: 'The current system. The screen holds no information about where any of these rooms are. The student\u2019s name, UID and residency classification have been painted out of this image.',
    toBeAlt: 'Two versions of the redesigned registration screen, each with a campus map, a guide to finding classrooms, and a travel time panel. Personal fields are painted out.',
    toBeCap: 'Left, a schedule the system flags: Hornbake to Tawes is 15 minutes against a 15 minute gap. Right, the same student after swapping one section, with every leg under five minutes. Personal fields are painted out of both.',
  },

  // -------------------------------------------------------------------------
  find: {
    label: '09. Find A Space',
    tocIcon: 'search',
    title: 'The feature that already existed, at the bottom of the screen',
    lede: [
      'The university app has a Find a Space feature. It sits at the foot of the home screen under Additional Resources, and what it returns is a list of building names.',
      'We moved that feature up the home screen and gave it something to say.',
    ],
    problems: [
      {
        t: 'Find a Space returns names',
        d: 'The search is thin and the amenity information is vague, so a student cannot tell whether a space matches what they need before walking to it.',
      },
      {
        t: 'Libraries returns a catalogue',
        d: 'The Libraries entry links the catalogue and the opening hours. It says nothing about the study spaces inside, or what is in them.',
      },
      {
        t: 'Indoor Maps is a picture',
        d: 'Floor plans are shown as static images. A student has to work out where they are standing, because the plan cannot be interacted with like a live map.',
      },
    ],
    homeAlt: 'Three university app home screens side by side. The two on the left are the current app; the one on the right adds a Find a Space shortcut to Important Resources.',
    homeCap: 'Current, current, proposed. The only change on the home screen is a Find a Space shortcut promoted into Important Resources, where the shuttle and the calendars already are.',
    currentAlt: 'The current Find a Space, Libraries, Indoor Maps and Hornbake Library screens in the university app.',
    currentCap: 'What the three existing routes give a student today: an alphabetical building list, a catalogue link, and a floor plan that cannot be touched.',
    newAlt: 'The proposed Find a Space home screen, with activity tiles for classes, study, eat, leisure and sports, a building search, and saved favourite spaces.',
    newCap: 'The proposed entry point. Search by what you are doing, search by building, or go straight to a space you have saved. Choosing an activity opens the filters for it.',
  },

  // -------------------------------------------------------------------------
  spaces: {
    label: '10. Food And Study Spaces',
    tocIcon: 'filter',
    title: 'Every filter on these screens came out of the survey',
    lede: [
      'Every filter on these two screens answers something the research turned up. Price, dietary restrictions and distance come from §05\u2019s dining findings. Noise, crowd level and power outlets come from the study space findings. None of them is there because filter screens usually have them.',
    ],
    food: [
      {
        t: 'Sort by relevance or distance',
        d: 'Results can be ordered by how well they match the filters, or by how close they are, because those are different questions and the survey showed students asking both.',
      },
      {
        t: 'The filters stay visible on each result',
        d: 'Each result repeats the criteria it met as labels, so a student can see why it is in the list.',
      },
      {
        t: 'Take me there',
        d: 'Opens Apple or Google Maps with directions from where the student is standing. The app does not try to own the walk.',
      },
      {
        t: 'The menu is in the app',
        d: 'The dining menu shows in the result, so students with dietary restrictions or allergies can check the dishes before travelling.',
      },
    ],
    study: [
      {
        t: 'Crowd density, before leaving',
        d: 'A live and historical read on how busy a space is. The survey\u2019s single most common complaint about study space was crowding, and the cost of guessing wrong is the walk.',
      },
      {
        t: 'Temperature, as a first-class fact',
        d: 'Indoor temperature is shown per space. It came up unprompted in the research often enough to earn its own row.',
      },
      {
        t: 'The space itself',
        d: 'Where a room layout exists it is drawn, showing furniture and amenities such as discussion desks and whiteboards, so a student knows what to expect.',
      },
      {
        t: 'Favourites, and the filters that found them',
        d: 'A space can be saved to My Favourite Spaces, and the filter selections can be changed from the results screen without starting again.',
      },
    ],
    foodAlt: 'Three screens: eating space filters for opening hours, distance, price, noise, meal plan, dietary restrictions and cuisine; a result list; and a Chic-Fil-A detail page with crowd density and menu.',
    foodCap: 'Finding food. The filter set is long because the survey said the constraints are: price, distance, dietary need and whether there is anywhere to sit.',
    studyAlt: 'Three screens: study space filters for noise, crowd level, type of space, group size, distance and features; a result list; and a Quiet Study Area detail page with crowd density, temperature and a room plan.',
    studyCap: 'Finding a study space. Crowd density and temperature are the two facts a student currently has to travel to discover.',
  },

  // -------------------------------------------------------------------------
  buildings: {
    label: '11. Buildings And The Map',
    tocIcon: 'hierarchy',
    title: 'The same data, for students who think in buildings',
    lede: [
      'Some students start from the activity. Others start from the building they are already in, or the one they are walking past. The second route carries the same crowd and temperature data, read at a glance from the list.',
    ],
    rules: [
      {
        t: 'Only the uncomfortable temperatures get a colour',
        d: 'A label below 68\u00b0F reads blue, above 77\u00b0F reads red, and everything between is left plain. Colour is spent only where there is a decision to make.',
      },
      {
        t: 'Favourites sort first, by default',
        d: 'The building list can be ordered by favourites or alphabetically. Favourites lead, because a returning student is usually going somewhere they have been.',
      },
      {
        t: 'The map hands the walk straight to Maps',
        d: 'Search on map pins the buildings; choosing one opens its detail page, and Take Me There hands the walk to Apple or Google Maps.',
      },
    ],
    listAlt: 'Three screens: the activity tiles with a building search, and two building lists showing live crowd and temperature labels against each name.',
    listCap: 'Search by building. Each row carries the live crowd level and the indoor temperature, so the list answers the question without being opened.',
    mapAlt: 'Three screens: a campus map with building pins and a Hornbake Library card, a building search in progress, and the Architecture Building detail page.',
    mapCap: 'Map navigation. The map, the typed search and the detail page are three routes to the same record.',
  },
}

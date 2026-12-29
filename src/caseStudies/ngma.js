// ---------------------------------------------------------------------------
// ALL COPY FOR "REDESIGNING THE NATIONAL GALLERY OF MODERN ART WEBSITE".
// Transcribed from the Figma export ("VD Case Study.pdf") with
// tools/extract_case_study.py. Layout is in NgmaPage.jsx; nothing below is
// styling. See DESIGN.md §11d.
//
// This is a *visual design* case study, so its shape is different from the
// other three: short commentary sections alternating with full-bleed mockups
// of the redesigned site. The mockups are rendered images — they are Figma
// frames of a website, not this site's own UI, and rebuilding them as live
// markup would be reproducing the artefact rather than showing it.
//
// The export's orphan "Prototype" heading is resolved: the published version of
// this case study ends with a "Full Prototype Here" call to action, which is
// what that heading belongs to. It is `outro` below.
//
// The mockups' body copy is greeked ("Carrot cake jelly beans…") in the
// artwork. That is the artwork's own placeholder and it stays inside the
// images; none of it is repeated as live text here.
// ---------------------------------------------------------------------------

export const ngma = {
  slug: 'website-redesign-for-ngma-mumbai',

  hero: {
    title: 'Redesigning the National Gallery of Modern Art Website:',
    sub: 'Exploring Chaos to Calm',
    cta: { label: 'Full Website Here', href: 'https://tinyurl.com/mrxm99fh' },
  },

  // The published case study closes on this, and it is what the export's
  // orphan "Prototype" heading belongs to.
  outro: { title: 'Full Prototype Here', cta: { label: 'Full Website', href: 'https://tinyurl.com/mrxm99fh' } },

  // The two opening notes sit side by side in the artwork, the second set
  // right-aligned against the drawing between them.
  overview: {
    title: 'Overview',
    body: 'The National Gallery of Modern Art is a quiet building in a loud city. Step in off the Mumbai street and the noise drops away. The old website carried none of that, so I rebuilt it around the one thing the building already does: the site gets louder or calmer depending on how far into it you are.',
  },

  inspiration: {
    title: 'Inspiration',
    body: 'The gallery\u2019s spiral staircase gave me the whole visual language. Seen from below it is a set of rings; seen from the side it is a step repeat. I drew both flat, which is where the rosettes, concentric rings, stepped blocks and bursts come from. Every graphic on the site is one of those shapes or a band built out of them.',
  },

  moodboard: {
    title: 'Moodboard',
    body: 'The landing page is the street: heavy colour, big shapes, four things competing for you at once. It empties out the further in you go, until the collection pages are white with one burst of colour on them. I set that gradient on the moodboard before drawing a single page, so every later decision had somewhere to sit on it.',
    img: 'moodboard',
    alt: 'Moodboard: photographs of crowded Mumbai streets and markets on the left, a yellow double chevron, and calm white gallery interiors on the right.',
  },

  architecture: {
    title: 'Drawing from Architectural Elements',
    body: [
      'I worked from photographs of the staircase and took its parts out one at a time: the spiral, the rings it makes from directly underneath, the repeat of the treads, the half circles of the galleries off it. Flattened, they stop reading as a staircase and start working as pattern, which is the only form they are any use to a web page in.',
    ],
    aside: [
      'Borrowing from the building is the cheapest way to make a gallery\u2019s site look like that gallery and not like a template with its photographs swapped out. The motifs are the part a visitor could not get anywhere else.',
      'The shapes come from the architecture, which is modernist. The colours come from the work hanging inside it, which is not. Keeping those two sources separate is what stops the palette from going monochrome and museum-ish.',
    ],
    photos: { img: 'arch-photos', alt: 'Two photographs of the gallery’s spiral staircase and semi-circular galleries.' },
    // Vector, not a crop: an earlier raster cut of this area swallowed the
    // aside text beside it and printed it twice on the page.
    motifs: { alt: 'The motif set drawn from the staircase: rosettes, concentric rings, stepped blocks, bursts and asterisks.' },
  },

  cohesion: {
    title: 'Creating Cohesion through Systems',
    body: 'A motif used once is decoration. I built them into bands instead, wave, chevron and scallop, and used those to open and close every section. The point is that a page you have not seen before still reads as the same site, without you having to be told so.',
    img: 'cohesion',
    alt: 'The pattern system: wave, chevron and scallop bands built from the motifs, applied across page sections.',
  },

  colour: {
    title: 'Colour Scheme',
    body: [
      'Green and deep indigo come straight off the gallery\u2019s own logo, so the redesign builds on the branding it already has rather than replacing it.',
      'Mustard yellow is the street. Turquoise and midnight blue are the galleries. Tangerine and dusty rose are the two accents that keep the quiet pages from going flat.',
      'The palette is also how a page tells you where you are. Yellow does most of the work at the entrance and almost none of it by the time you reach the collection, which is white with a single accent.',
    ],
    // Five over two, as the artwork lays them out. The hex values are the
    // export's own labels, so they are the swatch and the caption both.
    swatches: [
      ['43A363', '355592', 'F5BD33', '58C3C3', '091133'],
      ['FF6A35', 'F45B6A'],
    ],
  },

  type: {
    title: 'Type',
    body: [
      'Quiche Display sets the headings. It is a display serif with unusually soft curves, and that is the reason it is here: it carries the weight a gallery name needs without the site turning into an auction catalogue.',
      'Articulat CF runs everything else. It is plain on purpose. At body size the job is to stay out of the way of the pictures, and most of this page is pictures.',
    ],
    img: 'type-specimen',
    alt: 'Type specimen: Quiche Display Medium and Articulat CF Regular set against a page of the redesign.',
  },

  // Each mockup is one rendered image of a Figma frame.
  //
  // THE CAPTIONS SAY WHAT TO NOTICE, not what is in the picture. The alt text
  // already describes the frame for somebody who cannot see it; a caption
  // repeating that is wasted. Each one names the decision the frame shows and
  // where it sits on the loud-to-quiet gradient, which is the only argument
  // this case study is making. Added 2026-12-29.
  pages: [
    {
      title: 'Landing Page',
      img: 'mock-landing',
      alt: 'The redesigned landing page: the gallery name over a painted background, then bold coloured bands announcing the collection and weekly events.',
      cap: 'The loudest page in the set, on purpose. Mustard and the full motif bands do the work here because this is the street end of the gradient, and nothing after this point is allowed to be busier.',
    },
    {
      title: 'About Us Page',
      img: 'mock-about',
      alt: 'The About page, telling the gallery’s history in large numerals (1996, 1456 artworks, the 1950s) against photographs of the building.',
      cap: 'History set as numerals rather than paragraphs. 1996, 1456 artworks, the 1950s: at that size the dates are the thing you read, and a visitor gets the gallery’s age without reading a history of it.',
    },
    {
      title: 'Exhibitions Page',
      img: 'mock-exhibitions',
      alt: 'The Exhibitions page: a featured show with ticket and virtual-tour buttons, then a grid of ongoing exhibitions.',
      cap: 'One show takes the top of the page and carries both actions, tickets and the virtual tour. Everything else currently running sits below it in a grid, so the page has an obvious first thing to do.',
    },
    {
      title: 'Events Page',
      img: 'mock-events',
      alt: 'The Events page: a title block over a wave band, then a two-column grid of events with dates, venues and admission.',
      cap: 'Date, venue and admission are on every card, because those three are what decide whether somebody can come. By this depth the wave band is the only decoration left.',
    },
    {
      title: 'Permanent Collection Page',
      img: 'mock-collection',
      alt: 'The Permanent Collection page: a long grid of artworks, each framed by coloured corner brackets drawn from the motif set.',
      cap: 'The quiet end of the gradient. White ground, no bands, and the motif cut back to corner brackets so the artwork is the only thing on the page with colour in it.',
    },
  ],
}

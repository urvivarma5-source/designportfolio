// Maps the illustrations' 24 inherited colours onto the site's palette, so
// the case studies stop each having their own scheme. Grouped by what the
// colour DOES in the art, not by hue distance: four greens that all mean
// "the green thing in this picture" become the one green.
export const PALETTE = {
  ink:    '#000000',
  paper:  '#f5f5f5',
  white:  '#ffffff',
  violet: '#4830ff',
  green:  '#00a860',
  orange: '#f07818',
  pink:   '#f04890',
  amber:  '#ffa800',
  // Background decoration only. Urvi introduced this tint when mocking the
  // marks into an illustration; it is the quietest thing that is
  // still a colour, which is what the dashed blobs behind Guide's figures
  // need to be. See DESIGN.md Â§2.1.
  blush:  '#f0d1d1',
}

export const MAP = {
  // near-blacks, all of them line work
  '#00160A': PALETTE.ink, '#0F1419': PALETTE.ink, '#000000': PALETTE.ink,
  '#555555': PALETTE.ink,
  // whites and off-whites, all of them fill
  '#FFFFFF': PALETTE.white, '#F5F8FF': PALETTE.white, '#E7EAEE': PALETTE.paper,
  '#C9C9C9': PALETTE.paper,
  // yellows
  '#FFB61D': PALETTE.amber, '#FFDE59': PALETTE.amber, '#F5BD33': PALETTE.amber,
  // oranges and terracottas
  '#DC6B01': PALETTE.orange, '#CC614D': PALETTE.orange, '#B55644': PALETTE.orange,
  // greens that are the SUBJECT: the cabinet, the building, the crowd
  '#2F6454': PALETTE.green, '#43A363': PALETTE.green,
  // the green that is NOT a subject. In guide1/guide2 this one colour draws
  // the dashed blob BEHIND the figure, nothing else. Mapped by hue it came
  // out shouting louder than the thing it sits behind, so it goes to the
  // background tint instead. Two greens, two roles, told apart by which hex
  // the export happened to use.
  '#2D6A4F': PALETTE.blush,
  // art-scout is the only file that uses this one, for its dashed blob.
  '#068269': PALETTE.blush,
  // reds and roses
  '#D6576B': PALETTE.pink, '#F45B6A': PALETTE.pink,
  '#F00000': PALETTE.pink, '#FF0000': PALETTE.pink,
  // violets
  '#5E35B1': PALETTE.violet, '#4A0DBF': PALETTE.violet,
}

// Two files use the blob green as their SUBJECT: a tick and a target. Sent
// to the background tint they would all but vanish on a light ground, so
// they keep the green. Colour alone cannot tell a subject from a backdrop;
// these are the only two places in 85 files where it gets it wrong.
export const OVERRIDES = {
  'guide1/mark-check.svg': { '#2D6A4F': PALETTE.green },
  'guide2/icon-target.svg': { '#2D6A4F': PALETTE.green },
}

export function recolour(svg, path = '') {
  const over = OVERRIDES[Object.keys(OVERRIDES).find((k) => path.endsWith(k))] || {}
  return svg.replace(/#[0-9A-Fa-f]{6}/g, (m) => {
    const u = m.toUpperCase()
    return over[u] ?? MAP[u] ?? m
  })
}

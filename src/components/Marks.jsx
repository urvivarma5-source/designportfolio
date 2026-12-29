import { Link } from 'react-router-dom'
import { content } from '../content'
import Mark from './Mark'
import { getProject } from '../projects'

// The symbol-grid landing page, built to the Figma frame in DESIGN.md §13.10.
// One screen: nav, two rows of marks, the name with the copy beside it, and a
// foot rule. Everything below is the work.
//
// Two things here are not obvious.
//
// 1. EACH MARK GETS ITS OWN viewBox. The symbols share a 240x240 grid but do
//    not fill it equally - station-navigator's ink is 208 across, elderease's
//    is 179 x 171. Rendered at one cell size they came out at visibly
//    different weights. Setting the viewBox to the mark's own ink box and
//    giving every svg the same height normalises the drawn size instead of
//    the box, which is what the Figma file does by hand. The boxes come from
//    src/symbolInk.js; regenerate with `npm run symbols:build`.
//
// 2. THE ROWS ARE space-between, NOT A GRID. Because the ink boxes now have
//    different widths, a six-column grid would leave the first and last marks
//    short of the margins. space-between puts the first mark's ink on the
//    left edge of the measure and the last mark's ink on the right, and the
//    name is sized to span exactly the same measure. That alignment between
//    the grid and the name is the whole composition, so it is worth the
//    columns not lining up perfectly between the two rows. They do not line
//    up in the Figma file either.
//
// The marks are abstract on purpose (DESIGN.md §13.3), so the hover has to
// name them: the mark takes its own colour and its label fades in underneath.
// The label is out of flow, so nothing reflows and no row jumps under the
// cursor.
//
// EACH MARK HAS ITS OWN HOVER COLOUR, not one shared accent, after the
// reference Urvi recorded. `tint` in content.js names it and the modifier
// class resolves it to a hex in global.css, so no colour is written here.
// Colour is the only thing that changes: no scale, no motion.
//
// The second line of the label is the project's discipline. It is read from
// `projects.js` by slug rather than repeated in content.js, so a project that
// is recategorised there changes here too and the two cannot disagree.
//
// Geometry is inlined from src/symbols.js rather than fetched as twelve
// files. That is what lets `currentColor` drive the hover, and it means no
// path has to be resolved against BASE_URL. Both that file and symbolInk.js
// are built from Urvi's Figma export by tools/symbols/from-figma.mjs.
// The five hot tints, dealt along the name one letter at a time. Five and
// eleven letters share no factor, so "Urvi Varma" never repeats a colour on
// two neighbours and the second word starts on a different one from the
// first.
const TINTS = ['violet', 'green', 'orange', 'pink', 'amber']

export default function Marks() {
  const { name, role, blurb, footLeft, footRight, items } = content.marks
  const rows = [items.slice(0, 6), items.slice(6)]

  return (
    <section className="marks" aria-label="Work">
      <div className="marks__rows">
        {rows.map((row, r) => (
          <ul className="marks__row" key={r}>
            {row.map(({ sym, slug, label, tint }) => (
                <li className="marks__cell" key={sym}>
                  <Link className={`marks__item marks__item--${tint}`} to={`/work/${slug}`}>
                    <Mark className="marks__svg" sym={sym} label={label} />
                    <span className="marks__label">
                      {label}
                      <span className="marks__cat">{getProject(slug)?.category}</span>
                    </span>
                  </Link>
                </li>
            ))}
          </ul>
        ))}
      </div>

      {/* The copy is bottom-aligned with the name's baseline rather than set
          above the grid: it fills the space the name's left edge leaves, and
          the two read as one block.

          THE ROLE BREAKS ON ITS PIPES, one title to a line, which is how
          Urvi's frame sets it. It used to be one string left to wrap, and
          that only landed on three lines because the column happened to be
          480 wide; the moment the column narrowed to 409 for the denser
          grid Urvi asked for (2026-12-28) it broke mid-title as "... |
          Design / Strategist". The pipes stay in content.js as the
          separator they are, and are not drawn. */}
      <div className="marks__lower">
        <div className="marks__intro">
          <p className="marks__role">
            {role.split(' | ').map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <p className="marks__blurb">{blurb}</p>
        </div>
        {/* THE COLOUR FOLLOWS THE CURSOR along the name, one letter at a
            time. Urvi, 2026-12-29: "the hover should follow cursor, this is
            like disco lights, that is not what I want."

            It was an animation before that, a wave running the length of
            the word on a loop. It was the wrong idea: a hover should
            answer the pointer, not perform. So each letter is its own
            hover target now and the CSS does the rest. Nothing here runs
            on a timer.

            Split into spans here rather than in content.js, because the
            split is presentation: `name` stays one string and anything
            else that reads it is unaffected.

            aria-label on the heading and aria-hidden on the pieces: a
            heading made of ten spans is read out letter by letter by some
            screen readers otherwise. */}
        <h1 className="marks__nameText" aria-label={name}>
          <span aria-hidden="true">
            {[...name].map((ch, i) => (
              <span
                className={`marks__ch marks__ch--${TINTS[i % TINTS.length]}`}
                key={`${ch}-${i}`}
              >
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            ))}
          </span>
        </h1>
      </div>

      <div className="marks__foot">
        <span>{footLeft}</span>
        <a className="marks__arrow" href="#work" aria-label="Scroll to recent work">
          &darr;
        </a>
        <a href="#work">{footRight}</a>
      </div>
    </section>
  )
}

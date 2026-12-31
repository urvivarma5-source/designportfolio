// The pieces all three SMARTER pages are built from. They exist because the
// three pages are one design language and repeating this markup three times is
// how the three would drift apart.
//
// Every piece here mirrors one of TCTD's: `Section` is its label plus bold
// italic serif title, `Probs` is its dashed icon cards, `NCards` is its
// numbered solid cards, `Stats` is its figure row. Not everything here has a
// TCTD twin: `Specs` exists because the form should follow the content rather
// than the reference.
// See DESIGN.md §4.13.

import Rich from '../lib/rich'
// Two different "marks" meet in this file, so they are named apart:
//   SiteMark  the landing page's project symbol (takes `sym`), shared with
//             the work cards and the scroll-to-top button
//   Mark      one drawing from the case-study icon set (takes `name`)
import SiteMark from '../components/Mark'
import Mark from './smarterMarks'

/**
 * The dashed frame, drawn rather than bordered. CSS `border-style: dashed`
 * lets the browser pick the dash length; Urvi's stroke is an exact one (dash
 * 10, gap 10, flat cap, miter join), so it is an SVG rect whose user units are
 * CSS pixels. Infographics only: never round an image with this.
 */
export const DashFrame = ({ radius = 9 }) => (
  <svg className="sm-dashframe" aria-hidden="true" preserveAspectRatio="none">
    <rect rx={radius} />
  </svg>
)

/**
 * One mark from the locked set in `art/icons/v3`, inlined.
 *
 * It was an `<img>` pointed at `src/assets/smarter/icon-*.svg` until
 * 2026-12-29. Those were a different hand: fine strokes on a 24 unit grid
 * with `#f07818` baked in, which could not be recoloured and did not match
 * the landing page's marks. Urvi: "use the appropriate ones in this study."
 *
 * Inlined because every path in the set is `currentColor`. An `<img>` would
 * resolve that against the SVG's own root and render each mark black.
 *
 * Only the three SMARTER pages use this `Icon`. The Guide and TCTD pages
 * each define their own against their own artwork, so they are untouched.
 */
export const Icon = ({ name, className }) => <Mark name={name} className={className} />

/** The hero: line art in a narrow column, the title in a dashed frame. */
/**
 * The hero: the project's own landing symbol, the title in a dashed frame.
 *
 * It was a Streamline illustration (`art[drawing]`) until 2026-12-29. Urvi:
 * "replace the graphic of the woman in the header with the icon from the
 * landing page with the same colour changing hover." Those drawings were a
 * third hand on the page, next to the marks and the case-study set, and a
 * generic figure at a laptop said nothing about the project. The landing
 * symbol does, and it is the same mark the work card and the scroll-to-top
 * button already draw, so a reader arrives on the thing they clicked.
 *
 * `mark` comes from `markFor(slug)` in Project.jsx. A page rendered without
 * one keeps its space rather than collapsing the two-column grid.
 */
export const Hero = ({ mark, hero }) => (
  <header className="sm-hero">
    <div className={mark ? `sm-hero__art sm-hero__art--${mark.tint}` : 'sm-hero__art'}>
      {mark && <SiteMark sym={mark.sym} className="sm-hero__sym" />}
    </div>
    <div className="sm-hero__frame">
      <DashFrame radius={10} />
      <h1 className="sm-h1">{hero.title}</h1>
      <p className="sm-hero__sub">
        <Rich value={hero.sub} />
      </p>
    </div>
  </header>
)

/** The four dashed figure cards. */
export const Stats = ({ items }) => (
  <ul className="sm-stats">
    {items.map((s) => (
      <li className="sm-stat" key={s.k}>
        <DashFrame />
        <Icon name={s.icon} className="sm-stat__icon" />
        <span className="sm-stat__v">{s.v}</span>
        <span className="sm-stat__k">{s.k}</span>
      </li>
    ))}
  </ul>
)

/** The four unframed meta items under the stat row. */
export const Metas = ({ items }) => (
  <ul className="sm-metas">
    {items.map((m) => (
      <li key={m.title}>
        <Icon name={m.icon} className="sm-meta__icon" />
        <p className="sm-meta__title">{m.title}</p>
        <p className="sm-meta__v">
          <Rich value={m.v} />
        </p>
      </li>
    ))}
  </ul>
)

/** A section's label, its bold italic serif title, and its short lede. */
export const Section = ({ label, title, lede }) => (
  <>
    <p className="sm-label">{label}</p>
    <h2 className="sm-title">{title}</h2>
    {lede && (
      <div className="sm-lede">
        {lede.map((p, i) => (
          <p key={i}>
            <Rich value={p} />
          </p>
        ))}
      </div>
    )}
  </>
)

/**
 * How many columns a card grid takes, and how far its last card stretches, so
 * a row is never left with one card sitting alone in it.
 *
 * Urvi's rule, 2026-09-26: "never have overflow items like this." A grid sized
 * by `auto-fit` picks its column count from the available width and ignores
 * how many cards there are, which is how seven cards ended up as 3 + 3 + 1.
 *
 * Columns divide the count where they can. Where they cannot, the last card
 * spans the empty cells, which reads as deliberate rather than left over:
 *
 *   2 -> 2 cols        3 -> 3 cols        4 -> 2 x 2
 *   5 -> 2 cols, last spans 2             6 -> 3 x 2
 *   7 -> 3 cols, last spans 3
 *
 * Cutting a card to reach a round number is the other fix, and it is the right
 * one when the card is weak. Watch the figures when you cut: nav §02 lists six
 * problems beside a sheet that pins seven, and the seventh, the component's
 * name, is carried by the caption rather than left to be counted.
 * See DESIGN.md §4.13.
 */
const gridFit = (n) => {
  const cols = n % 3 === 0 ? 3 : n % 2 === 0 ? 2 : n >= 6 ? 3 : 2
  const rem = n % cols
  return {
    '--cols': cols,
    '--last-span': rem ? cols - rem + 1 : 1,
    // The narrow breakpoint is always two columns, so the last card stretches
    // there whenever the count is odd.
    '--last-span-narrow': n % 2 ? 2 : 1,
  }
}

/** Numbered solid cards. The number is a counter, so order is the numbering. */
export const NCards = ({ items }) => (
  <ol className="sm-ncards" style={gridFit(items.length)}>
    {items.map((c) => (
      <li className="sm-ncard" key={c.t}>
        <div className="sm-ncard__head">
          <h3 className="sm-ncard__title">{c.t}</h3>
        </div>
        <p className="sm-ncard__body">
          <Rich value={c.d} />
        </p>
      </li>
    ))}
  </ol>
)

/** Dashed cards: icon, serif title, an orange note, prose on the tint band. */
export const Probs = ({ items }) => (
  <div className="sm-probs" style={gridFit(items.length)}>
    {items.map((p) => (
      <div className="sm-prob" key={p.t}>
        <DashFrame />
        <Icon name={p.icon} className="sm-prob__icon" />
        <h3 className="sm-prob__title">{p.t}</h3>
        <p className="sm-prob__note">{p.note || ' '}</p>
        <p className="sm-prob__text">
          <Rich value={p.d} />
        </p>
      </div>
    ))}
  </div>
)

/** Three short steps side by side, for a sequence that must not be prose. */
export const Steps = ({ items }) => (
  <ol className="sm-steps">
    {items.map((s, i) => (
      <li className="sm-step" key={s.t}>
        <span className="sm-step__n">{String(i + 1).padStart(2, '0')}</span>
        <h3 className="sm-step__t">{s.t}</h3>
        <p className="sm-step__d">
          <Rich value={s.d} />
        </p>
      </li>
    ))}
  </ol>
)

/**
 * A set of specification values. Deliberately not TCTD's bar chart: a bar
 * implies a magnitude worth comparing, and a row height against an icon size
 * is not that. Same visual language, honest form.
 */
export const Specs = ({ items }) => (
  <div className="sm-specs">
    <DashFrame />
    {items.map((b) => (
      <div className="sm-spec" key={b.k}>
        <span className="sm-spec__k">{b.k}</span>
        <span className="sm-spec__v">{b.v}</span>
        <span className="sm-spec__note">{b.note}</span>
      </div>
    ))}
  </div>
)

/**
 * A flow set as chips with arrows between, never as a sentence. Pass
 * `set` for a list of peers rather than a sequence: it drops the arrows,
 * which otherwise claim an order that is not there.
 */
export const Chips = ({ label, items, set = false }) => (
  <div className="sm-flow">
    {label && <p className="sm-card__label">{label}</p>}
    <ul className={set ? 'sm-chips sm-chips--set' : 'sm-chips'}>
      {items.map((c) => (
        <li key={c}>
          <span className="sm-chip">{c}</span>
        </li>
      ))}
    </ul>
  </div>
)

export const Bullets = ({ items }) => (
  <ul className="sm-bullets">
    {items.map((i) => (
      <li key={i}>
        <Rich value={i} />
      </li>
    ))}
  </ul>
)

/** Solid cards with a labelled block inside, TCTD's Department A / B shape. */
export const Cards = ({ items }) => (
  <div className="sm-cards" style={gridFit(items.length)}>
    {items.map((c) => (
      <div className="sm-card" key={c.t}>
        <h3 className="sm-card__title">{c.t}</h3>
        {c.sub && <p className="sm-card__sub">{c.sub}</p>}
        {c.label && <p className="sm-card__label">{c.label}</p>}
        <p className="sm-card__body">
          <Rich value={c.body} />
        </p>
      </div>
    ))}
  </div>
)

export const Pull = ({ label, children }) => (
  <div className="sm-pull-wrap">
    {label && <p className="sm-label">{label}</p>}
    <p className="sm-pull">{children}</p>
  </div>
)

/** The one question per page that was still open at handover. */
export const Ask = ({ label, body, after }) => (
  <aside className="sm-ask">
    <DashFrame />
    <p className="sm-ask__label">{label}</p>
    <p>
      <Rich value={body} />
    </p>
    {after && <p className="sm-ask__after">{after}</p>}
  </aside>
)

/**
 * An input map: what you press or click, and what the component does. Grouped
 * by what you are touching, with the trigger drawn as a key rather than set as
 * bold text.
 *
 * This replaced a two-column table. The table was correct and unreadable: nine
 * rows of bold phrase against sentence, where four of the nine are arrow keys
 * that a reader recognises as a shape far faster than as the word "Right".
 * A `<kbd>` is also the right element for it, which the table's `<th>` was not.
 */
export const Keymap = ({ groups }) => (
  <div className="sm-keymap">
    {groups.map((g) => (
      <section className="sm-keygroup" key={g.label}>
        <h3 className="sm-keygroup__head">
          <Icon name={g.icon} className="sm-keygroup__icon" />
          {g.label}
        </h3>
        <dl className="sm-keyrows">
          {g.rows.map((r) => (
            <div className="sm-keyrow" key={r.keys.join('+')}>
              <dt className="sm-keyrow__keys">
                {r.keys.map((k) =>
                  // A condition is not something you press, so it is a plain
                  // chip and a <span>. `<kbd>` means keyboard input, and
                  // "Under 1024 px" is not that.
                  g.kind === 'state' ? (
                    <span className="sm-cond" key={k}>
                      {k}
                    </span>
                  ) : (
                    // A single glyph gets a square cap; a phrase keeps its width.
                    <kbd className={k.length === 1 ? 'sm-key sm-key--glyph' : 'sm-key'} key={k}>
                      {k}
                    </kbd>
                  ),
                )}
              </dt>
              <dd className="sm-keyrow__d">
                <Rich value={r.d} />
              </dd>
            </div>
          ))}
        </dl>
      </section>
    ))}
  </div>
)

/**
 * A rendered design sheet, with an optional numbered key under it.
 *
 * The key is the half of an annotation that has to stay live text. The badges
 * are drawn into the raster, where their size is fixed by the crop and nothing
 * in CSS can raise it; the words sit in an <ol> below, where they scale with
 * the page, hold the 12px floor on a phone, and can be selected and searched.
 * Splitting them is also what lets a screenshot be annotated at all: a 1440pt
 * product screen has no margin to write a sentence in. See DESIGN.md §9.24.
 *
 * `keys[i]` is the note for badge i + 1, so the order is the numbering.
 */
export const Fig = ({ src, alt, cap, keys, narrow }) => (
  <figure className={'sm-fig sm-fig--framed' + (narrow ? ' sm-fig--narrow' : '')}>
    <img src={src} alt={alt} loading="lazy" />
    {cap && <figcaption>{cap}</figcaption>}
    {keys && (
      <ol className="sm-figkey">
        {keys.map((k, i) => (
          <li key={i}>
            <span className="sm-figkey__n" aria-hidden="true">
              {i + 1}
            </span>
            <span className="sm-figkey__d">
              <Rich value={k} />
            </span>
          </li>
        ))}
      </ol>
    )}
  </figure>
)

/**
 * Task results with a completion rate. The bar is the point: three tasks at
 * 100% and one at 0% is the finding of the round, and a row of bars says it
 * before the sentences do.
 *
 * The bar is `aria-hidden` and the figure is real text beside it, so the
 * number is never only a length.
 */
/**
 * Task completion as a filled count out of the panel, not as a bar.
 *
 * It was four full-width bars and three of them sat at 100%. Three identical
 * maxed-out bars carry no information, and the one that mattered, the zero,
 * was drawn as an empty outline: the least ink on the page given to the
 * finding the whole section turns on. Urvi, 2026-12-29: "improve the quality
 * of the data visualization."
 *
 * Six dots say the same thing in a tenth of the width and show the
 * denominator with it. "0 of 6" is a harder, more honest fact than "0%",
 * because six is a small panel and a reader is entitled to see that.
 */
export const Results = ({ items, of }) => (
  <ol className="sm-results">
    {items.map((r) => (
      <li className={r.done ? 'sm-result' : 'sm-result sm-result--zero'} key={r.t}>
        <div className="sm-result__head">
          <h3 className="sm-result__t">{r.t}</h3>
          <span className="sm-result__dots" aria-hidden="true">
            {Array.from({ length: of }, (_, i) => (
              <span className={i < r.done ? 'sm-result__dot is-on' : 'sm-result__dot'} key={i} />
            ))}
          </span>
          <span className="sm-result__n">
            {r.done} of {of}
          </span>
        </div>
        <p className="sm-result__d">
          <Rich value={r.d} />
        </p>
        {r.quote && (
          <p className="sm-result__quote">
            {r.quote}
            {/* Only the quotes Urvi's source doc attributes carry a code.
                The other two are unattributed in the record and stay that
                way; inventing a participant number would be inventing a
                participant. */}
            {r.who && <cite className="sm-result__who">{r.who}</cite>}
          </p>
        )}
      </li>
    ))}
  </ol>
)

/**
 * A named set that is content rather than metadata.
 *
 * The eight roles were a row of small pills under a small-caps label, which
 * Urvi read as "an afterthought, there is nothing that makes it readable"
 * (2026-12-29). Pills are right for three or four tags and wrong for eight
 * things a reader is meant to take in: they wrap into a cramped block, every
 * one is the same weight, and nothing tells you how many there are.
 *
 * A grid of eight marks fixes all three: at four across the set reads as two
 * tidy rows, and each role is told apart by its own drawing.
 *
 * It went through an index number and a hairline rule per cell before the
 * icons arrived. Urvi, 2026-12-29: "the roles- use the icons we made in the
 * other chat", then "roles should be in this format, big icon and role
 * below, remove the intermediate strokes". Both the number and the rules
 * were compensating for rows that looked alike, which is a job the marks now
 * do; eight rules round eight short names only fenced the set back into the
 * table it was supposed to stop being.
 *
 * The shape is the stat card's, a centred column with the mark on top, but
 * **without the stat row's ring**: Urvi, same day, "I dont want any circles
 * around the icons, leave them as is." See the note by `.sm-roster__icon`.
 */
export const Roster = ({ label, items }) => (
  <div className="sm-roster">
    {label && <p className="sm-card__label">{label}</p>}
    <ul className="sm-roster__list">
      {items.map((r) => (
        <li className="sm-roster__item" key={r.t}>
          <Mark name={r.icon} className="sm-roster__icon" />
          <span className="sm-roster__t">{r.t}</span>
        </li>
      ))}
    </ul>
  </div>
)
/**
 * A provenance strip. Three or four stages, each a count, what it is, and
 * whose work it was. Arrows between, because this one really is a sequence:
 * the flows were drawn from the interviews.
 *
 * It exists to replace a paragraph. "The team had already interviewed six
 * researchers, and I turned that into a flow for each of eight roles" is a
 * sentence a reader skims; three cards with 6, 8 and 4 on them is a sentence
 * they take in at a glance, and it shows where somebody else's work stops
 * and Urvi's starts without having to say so twice.
 */
export const Trace = ({ items }) => (
  <ol className="sm-trace">
    {items.map((s, i) => (
      <li className="sm-trace__step" key={s.t}>
        <div className="sm-trace__card">
          <DashFrame />
          <span className="sm-trace__n">{s.n}</span>
          <span className="sm-trace__t">{s.t}</span>
          <span className="sm-trace__who">{s.who}</span>
        </div>
        {i < items.length - 1 && (
          <span className="sm-trace__arrow" aria-hidden="true">
            &#8594;
          </span>
        )}
      </li>
    ))}
  </ol>
)

/**
 * The coverage matrix: which domains appear in which surface.
 *
 * This replaced a dashed box of five domains with a line drawn across to a
 * bracket of three surfaces. Urvi, 2026-12-29: "improve these graphics, why
 * are they so poor." Three things were wrong with it. The dashed frame was
 * borrowed from the stat cards and meant nothing here. The connector left
 * the box at no particular item and arrived at no particular surface, so it
 * asserted a relationship without showing one. And it spent the full width
 * of the page saying "five, then three", which is the sentence above it.
 *
 * A matrix says the same thing and is checkable. Every cell was read off the
 * shipped screens, and doing that turned up the part worth drawing: the five
 * really are in all three, and each surface then adds what only it needs. A
 * tidy five-by-three would have been easier to draw and would have hidden
 * that.
 *
 * `in` is a count rather than a flag, so the one domain that splits in two
 * on the intake form shows as two marks instead of needing a footnote.
 */
const Cell = ({ n }) => (
  <td className="sm-mx__cell">
    {n === 0 ? (
      <span className="sm-mx__none" aria-hidden="true" />
    ) : (
      <span className="sm-mx__marks" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <span className="sm-mx__dot" key={i} />
        ))}
      </span>
    )}
    <span className="sm-sr">
      {n === 0 ? 'not here' : n === 1 ? 'one section' : 'two sections'}
    </span>
  </td>
)

export const Matrix = ({ cols, sharedLabel, shared, localLabel, local, note }) => (
  <div className="sm-mx">
    <table className="sm-mx__t">
      <thead>
        <tr>
          <td className="sm-mx__corner" />
          {cols.map((c) => (
            <th className="sm-mx__colh" scope="col" key={c}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          <th className="sm-mx__bandh" scope="colgroup" colSpan={cols.length + 1}>
            {sharedLabel}
          </th>
        </tr>
        {shared.map((r) => (
          <tr key={r.t}>
            <th className="sm-mx__rowh" scope="row">
              {r.t}
            </th>
            {r.in.map((n, i) => (
              <Cell n={n} key={cols[i]} />
            ))}
          </tr>
        ))}
        <tr>
          <th className="sm-mx__bandh" scope="colgroup" colSpan={cols.length + 1}>
            {localLabel}
          </th>
        </tr>
        {local.map((r) => (
          <tr key={r.t}>
            <th className="sm-mx__rowh" scope="row">
              {r.t}
            </th>
            {r.in.map((n, i) => (
              <Cell n={n} key={cols[i]} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {note && <p className="sm-mx__note">{note}</p>}
  </div>
)

export const Swap = ({ items }) => (
  <ol className="sm-swap">
    {items.map((s) => (
      <li className={s.fail ? 'sm-swap__side sm-swap__side--fail' : 'sm-swap__side'} key={s.t}>
        <DashFrame />
        <p className="sm-card__label">{s.label}</p>
        <h3 className="sm-swap__t">{s.t}</h3>
        {s.stat && <p className="sm-swap__stat">{s.stat}</p>}
        <p className="sm-swap__d">
          <Rich value={s.d} />
        </p>
      </li>
    ))}
  </ol>
)

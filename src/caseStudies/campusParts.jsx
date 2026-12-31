// The four pieces the campus study needs that the SMARTER kit does not have.
// Everything else on the page comes from smarterParts.jsx, which is the shared
// case-study kit rather than a SMARTER-only one. See DESIGN.md §4.13 and §11g.
//
// Each of these exists because reusing something close would have misstated
// the data:
//   Bars      the survey's percentages really are magnitudes out of a known
//             denominator, so a bar is honest here in a way it was not in the
//             library study (see the note on `Specs` in smarterParts.jsx).
//   Lists     "what makes a good space" against "what makes a bad space" is a
//             pair of lists, and `Cards` would have made each one a paragraph.
//   Insights  a finding plus the line from the transcript that carries it.
//             `Probs` has no place for an attributed quote; `Results` has one
//             but drags a completion count in with it.
//   Personas  two long profiles with two sub-lists each. Nothing in the kit
//             holds that shape.

import Rich from '../lib/rich'
import { DashFrame, Icon } from './smarterParts'

/**
 * A row of labelled bars.
 *
 * `of` switches the figure from a percentage to a count out of a stated
 * denominator, and scales the bar against that denominator rather than
 * against the largest value in the set. Scaling to the largest value makes
 * every chart's top bar full width, which reads as "the most" and tells you
 * nothing about how much.
 *
 * The bar is `aria-hidden` and the figure beside it is real text, so the
 * number is never only a length.
 */
export const Bars = ({ label, items, of, note }) => (
  <div className="c-bars">
    {label && <p className="sm-card__label">{label}</p>}
    <ul className="c-bars__list">
      {items.map((b) => (
        <li className="c-bars__row" key={b.k}>
          <span className="c-bars__k">{b.k}</span>
          <span className="c-bars__track" aria-hidden="true">
            <span
              className="c-bars__fill"
              style={{ '--pct': `${of ? (b.v / of) * 100 : b.v}%` }}
            />
          </span>
          <span className="c-bars__v">{of ? `${b.v} of ${of}` : `${b.v}%`}</span>
        </li>
      ))}
    </ul>
    {note && <p className="c-bars__note">{note}</p>}
  </div>
)

/** Two or more titled lists side by side. */
export const Lists = ({ cols }) => (
  <div className="c-lists">
    {cols.map((c) => (
      <div className="c-list" key={c.t}>
        <p className="sm-card__label">{c.t}</p>
        <ul className="sm-bullets">
          {c.items.map((i) => (
            <li key={i}>
              <Rich value={i} />
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
)

/** A finding, and the line from the transcript that carries it. */
export const Insights = ({ items }) => (
  <ul className="c-insights">
    {items.map((p) => (
      <li className="c-insight" key={p.t}>
        <DashFrame />
        <Icon name={p.icon} className="c-insight__icon" />
        <h3 className="c-insight__t">{p.t}</h3>
        <p className="c-insight__d">
          <Rich value={p.d} />
        </p>
        <blockquote className="c-insight__q">
          <p>{p.quote}</p>
          <cite>{p.who}</cite>
        </blockquote>
      </li>
    ))}
  </ul>
)

/** The two personas, each a profile with goals and challenges under it. */
export const Personas = ({ items }) => (
  <div className="c-personas">
    {items.map((p) => (
      <article className="c-persona" key={p.name}>
        <p className="sm-card__label">{p.kind}</p>
        <h3 className="c-persona__name">{p.name}</h3>
        <p className="c-persona__role">{p.role}</p>
        <dl className="c-persona__facts">
          {p.facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
        <p className="c-persona__bio">
          <Rich value={p.bio} />
        </p>
        <Lists
          cols={[
            { t: p.goalsLabel, items: p.goals },
            { t: p.challengesLabel, items: p.challenges },
          ]}
        />
        <blockquote className="c-persona__q">
          <p>{p.quote}</p>
        </blockquote>
      </article>
    ))}
  </div>
)

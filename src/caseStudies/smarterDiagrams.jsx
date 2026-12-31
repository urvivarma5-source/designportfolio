// Two conceptual diagrams for "Making a Sensor Station Navigable".
//
// Urvi, 2026-12-30: "make some conceptual diagrams that show how the actual
// navigation works, so it's value can be seen at one time, the point of the
// work is to show the thinking behind the work."
//
// Every other figure on this page is a picture of the thing that was built.
// These two are pictures of the IDEA, which the study argued in prose and
// never drew:
//
//   Axes    the two controls are orthogonal. The tabs choose an aspect, the
//           navigator chooses a subject, and a view is the pair. Neither
//           control can name a view on its own, which is the whole reason
//           they stopped competing.
//   Matrix  the same model, filled in, and the scoping decision falls out of
//           it for free: three of the four columns hold the same values
//           whichever row you are on, so there is nothing there for the
//           navigator to change. §05 argues this in words; the table shows it
//           in one look.
//
// LIVE HTML, NOT A RENDERED SHEET. A conceptual diagram is boxes and words,
// so it costs nothing to keep it as text: it holds the 12px floor at any
// width, reflows on a phone, is selectable and searchable, takes the page's
// own palette, and needs no Chrome (§9.26c). The rastered sheets in art/ are
// screenshots of a real interface and could not be done this way.
//
// The matrix is a real <table> with `rowSpan`, not a CSS grid. The three
// constant columns ARE one cell each, so the merge is the markup rather than
// a drawing of a merge, and a screen reader reads the same fact the eye does.

import Rich from '../lib/rich'

// ---------------------------------------------------------------------------
// The two axes, and the view that is their intersection.
export const Axes = ({ label, tabs, nav, out }) => (
  <figure className="sm-axes">
    {label && <figcaption className="sm-axes__label">{label}</figcaption>}

    <div className="sm-axes__pair">
      {[tabs, nav].map((c) => (
        <div className="sm-axes__ctl" key={c.who}>
          <p className="sm-axes__who">{c.who}</p>
          <ul className="sm-axes__opts">
            {c.opts.map((o, i) => (
              // `depth` steps the navigator's options in, so the column that
              // carries a hierarchy looks like one before you read a word.
              <li key={o} style={c.stepped ? { marginInlineStart: `calc(${i} * 14px * var(--sm-k))` } : undefined}>
                {o}
              </li>
            ))}
          </ul>
          <p className="sm-axes__q">
            <Rich value={c.q} />
          </p>
        </div>
      ))}
    </div>

    <p className="sm-axes__out">
      <Rich value={out} />
    </p>
  </figure>
)

// ---------------------------------------------------------------------------
// Subject down the side, aspect across the top.
export const Matrix = ({ label, cols, rows, same, note }) => (
  <figure className="sm-matrix">
    {label && <figcaption className="sm-matrix__label">{label}</figcaption>}

    <div className="sm-matrix__scroll">
      <table className="sm-matrix__t">
        <thead>
          <tr>
            <td className="sm-matrix__corner" />
            {cols.map((c, i) => (
              <th scope="col" key={c} className={i === 0 ? 'is-live' : undefined}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.r}>
              <th scope="row">{row.r}</th>
              {/* The column that varies has to be seen varying, so each row
                  carries its own values rather than a sentence about them. */}
              <td className="is-live">{row.v}</td>
              {/* The columns that hold still are ONE cell over all of them.
                  Saying it once, in a block, is the finding. */}
              {i === 0 && (
                <td className="is-flat" colSpan={cols.length - 1} rowSpan={rows.length}>
                  {same}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {note && (
      <p className="sm-matrix__note">
        <Rich value={note} />
      </p>
    )}
  </figure>
)

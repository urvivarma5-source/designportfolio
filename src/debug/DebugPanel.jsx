/**
 * The local-only debug panel. See src/debug/controls.js to add a control;
 * this file should not need editing to add one.
 *
 * It mounts outside the React app, into its own node on <body>, so it cannot
 * affect the page's layout, the router, or StrictMode's double render. It
 * writes CSS custom properties on <html> and nothing else, so closing it or
 * resetting it leaves the page exactly as shipped.
 *
 * Values persist in localStorage, because the point is to drag a slider,
 * reload, and still be looking at the value you chose.
 */
import { useCallback, useEffect, useState } from 'react'
import { CONTROLS } from './controls'

const KEY = 'uv-debug'

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

function apply(id, v) {
  const c = CONTROLS.find((c) => c.id === id)
  if (!c) return
  document.documentElement.style.setProperty(c.css, `${v}${c.unit}`)
}

function clear(id) {
  const c = CONTROLS.find((c) => c.id === id)
  if (c) document.documentElement.style.removeProperty(c.css)
}

export default function DebugPanel() {
  const [open, setOpen] = useState(() => load().__open ?? false)
  const [vals, setVals] = useState(() => {
    const saved = load()
    const out = {}
    for (const c of CONTROLS) out[c.id] = saved[c.id] ?? c.value
    return out
  })

  // write every value that differs from the shipped one, and only those
  useEffect(() => {
    for (const c of CONTROLS) {
      if (vals[c.id] === c.value) clear(c.id)
      else apply(c.id, vals[c.id])
    }
    localStorage.setItem(KEY, JSON.stringify({ ...vals, __open: open }))
  }, [vals, open])

  // alt+D, so it does not collide with anything the browser owns
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const set = useCallback((id, v) => setVals((s) => ({ ...s, [id]: v })), [])
  const reset = useCallback(() => {
    const out = {}
    for (const c of CONTROLS) out[c.id] = c.value
    setVals(out)
  }, [])

  const changed = CONTROLS.filter((c) => vals[c.id] !== c.value)

  const copy = useCallback(() => {
    const text = changed.length
      ? changed.map((c) => `${c.css}: ${vals[c.id]}${c.unit};`).join('\n')
      : '(nothing changed from the shipped values)'
    navigator.clipboard?.writeText(text)
  }, [changed, vals])

  if (!open) {
    return (
      <button className="dbg__tab" onClick={() => setOpen(true)} title="alt+D">
        debug{changed.length ? ` (${changed.length})` : ''}
      </button>
    )
  }

  return (
    <div className="dbg">
      <div className="dbg__head">
        <span className="dbg__title">debug &middot; local only</span>
        <button className="dbg__x" onClick={() => setOpen(false)} title="alt+D">
          close
        </button>
      </div>

      {CONTROLS.map((c) => {
        const v = vals[c.id]
        const dirty = v !== c.value
        return (
          <div className="dbg__row" key={c.id}>
            <div className="dbg__label">
              <span>{c.label}</span>
              <span className={dirty ? 'dbg__val dbg__val--on' : 'dbg__val'}>
                {v}
                {c.unit}
              </span>
            </div>
            <div className="dbg__input">
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={v}
                onChange={(e) => set(c.id, Number(e.target.value))}
              />
              <input
                type="number"
                min={c.min}
                max={c.max}
                step={c.step}
                value={v}
                onChange={(e) => set(c.id, Number(e.target.value))}
              />
            </div>
            {c.note && <p className="dbg__note">{c.note}</p>}
          </div>
        )
      })}

      {!CONTROLS.length && <p className="dbg__note">No controls yet.</p>}

      <div className="dbg__foot">
        <button onClick={reset} disabled={!changed.length}>
          reset
        </button>
        <button onClick={copy} disabled={!changed.length}>
          copy css
        </button>
      </div>
    </div>
  )
}

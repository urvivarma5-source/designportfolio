/**
 * THE DEBUG PANEL'S CONTROLS. This is the file to edit.
 *
 * Urvi asked for a local-only panel whose controls change over time, so
 * adding one is meant to be a single entry here and nothing else. The panel
 * reads this list and builds itself; it knows nothing about what any control
 * is for.
 *
 * HOW A CONTROL WORKS. Each one writes a CSS custom property on <html>, and
 * the stylesheet reads that property with the shipped value as its fallback:
 *
 *     stroke-width: var(--scrawl-w, 18px);
 *
 * So with the panel closed, or in production where it never loads, the
 * fallback is what renders and nothing has changed. The panel only ever adds
 * an override on top. That is why `value` below must match the fallback in
 * global.css: it is the "no change" position, and Reset returns to it.
 *
 * Fields:
 *   id     unique, also the localStorage key suffix
 *   label  what the panel shows
 *   css    the custom property to set on <html>
 *   unit   appended to the number ('px', 'ms', '' for unitless)
 *   value  the shipped value, and what Reset goes back to
 *   min/max/step  the slider's range
 *   note   optional one-liner under the control
 */
export const CONTROLS = [
  {
    id: 'scrawl-w',
    label: 'Scrawl stroke',
    css: '--scrawl-w',
    unit: 'px',
    value: 18,
    min: 0,
    max: 40,
    step: 0.5,
    note: 'The nav hover\u2019s pen. 18 is 0.64 of the 28px link.',
  },
  {
    id: 'tab-scrawl-w',
    label: 'Pill scrawl',
    css: '--tab-scrawl-w',
    unit: 'px',
    value: 25,
    min: 0,
    max: 48,
    step: 0.5,
    note: 'The work filters\u2019 pen. The same 0.64, of a 39px pill.',
  },
]

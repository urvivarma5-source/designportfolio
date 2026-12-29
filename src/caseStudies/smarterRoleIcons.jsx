// The eight role icons, inlined.
//
// Drawn in the icon set that lives in `art/icons/v3`, which is the same hand
// as the landing page's marks: thick strokes, slightly abstracted, a few
// dashes. Urvi, 2026-12-29: "the roles- use the icons we made in the other
// chat."
//
// **Inlined, not `<img src={...}>`.** Every path is `currentColor`, so
// inlining lets one CSS rule tint the whole set with the rest of the page's
// structure. An `<img>` would resolve `currentColor` against the SVG's own
// root and render them all black, which is the trap DESIGN.md records for
// the case-study icons in `icons.js`.
//
// **Every id is namespaced with its slug.** Five of the eight carry a mask
// and all five ship it as `id="k1"`. Inlined together on one page those ids
// collide, every masked icon resolves to the first `k1` in the document, and
// four of them silently draw the wrong shape. Generated, so the rename
// cannot be forgotten: regenerate rather than hand-editing.
//
// The `#fff` and `#000` inside a `<mask>` are luminance, not colour. Do not
// swap them for `currentColor`; that turns the mask off.

const Investigator = () => (
  <>
    <path d="M70 27L104 27" fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M66 60H108V118H66Z" fill="currentColor" stroke="currentColor" strokeWidth="24" strokeLinejoin="round"/>
    <path d="M87 148L87 151" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M45 180L58.8 180M80.1 180L93.9 180M115.2 180L129 180" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M112 84H126A66 66 0 0 1 192 150C192 174 184 192 174 206" fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M34 214L206 214" fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const ProjectManager = () => (
  <>
    <path d="M33 46L88 46" fill="none" stroke="currentColor" strokeWidth="42" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M75 112L130 112" fill="none" stroke="currentColor" strokeWidth="42" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M117 178L144 178" fill="none" stroke="currentColor" strokeWidth="42" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M201 156L219 178L201 200L183 178Z" fill="currentColor" stroke="currentColor" strokeWidth="16" strokeLinejoin="round"/>
    <path d="M201 32L201 48.1M201 70.95L201 87.05M201 109.9L201 126" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const DataManager = () => (
  <>
    <mask id="data-manager-k1" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
    <path fill="#fff" d="M0 0H240V240H0Z"/>
    <path d="M45 42A75 24 0 0 1 195 42A75 24 0 0 1 45 42Z" fill="#000" stroke="#000" strokeWidth="32" strokeLinejoin="round"/>
    <path d="M34.5 89A85.5 34.5 0 0 0 205.5 89" fill="none" stroke="#000" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/>
    </mask>
    <g mask="url(#data-manager-k1)">
    <path d="M45 42H195V136A75 26 0 0 1 45 136Z" fill="currentColor" stroke="currentColor" strokeWidth="10" strokeLinejoin="round"/>
    </g>
    <path d="M45 42A75 24 0 0 1 195 42A75 24 0 0 1 45 42Z" fill="currentColor" stroke="currentColor" strokeWidth="10" strokeLinejoin="round"/>
    <path d="M47 167L47 183.1M65.19 205.83Q72.66 208.89 80.52 210.71M111.95 214.83Q120 215.17 128.05 214.83M159.48 210.71Q167.34 208.89 174.81 205.83M193 183.1L193 167" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const Statistician = () => (
  <>
    <path d="M32 178L32 210" fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M76 138L76 210" fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M120 106L120 210" fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M164 138L164 210" fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M208 178L208 210" fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M20 140Q28.1 139.1 35.29 135.28M58.09 113Q62.55 106.29 66.35 99.19M80.89 70.46Q84.54 63.27 88.78 56.43M112.07 35.17Q120 32.83 127.93 35.17M151.22 56.43Q155.46 63.27 159.11 70.46M173.65 99.19Q177.45 106.29 181.91 113M204.71 135.28Q211.9 139.1 220 140" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const SensorDeveloper = () => (
  <>
    <mask id="sensor-developer-k1" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
    <path fill="#fff" d="M0 0H240V240H0Z"/>
    <circle cx="120" cy="120" r="25.5" fill="none" stroke="#000" strokeWidth="13"/>
    </mask>
    <g mask="url(#sensor-developer-k1)">
    <path d="M76 76H164V164H76Z" fill="currentColor" stroke="currentColor" strokeWidth="30" strokeLinejoin="round"/>
    </g>
    <path d="M84 24L84 40" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M120 24L120 40" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M156 24L156 40" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M216 84L200 84" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M216 120L200 120" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M216 156L200 156" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M156 216L156 200" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M120 216L120 200" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M84 216L84 200" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M24 156L40 156" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M24 120L40 120" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M24 84L40 84" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const BiomedicalInformatician = () => (
  <>
    <mask id="biomedical-informatician-k1" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
    <path fill="#fff" d="M0 0H240V240H0Z"/>
    <path d="M62 26C62 74 178 72 178 120C178 168 62 166 62 214" fill="none" stroke="#000" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round"/>
    </mask>
    <g mask="url(#biomedical-informatician-k1)">
    <path d="M178 26C178 74 62 72 62 120C62 168 178 166 178 214" fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <path d="M62 26C62 74 178 72 178 120C178 168 62 166 62 214" fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M107 31L133 31" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M108 109L132 109" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M108 131L132 131" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M107 209L133 209" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const DeploymentSpecialist = () => (
  <>
    <mask id="deployment-specialist-k1" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
    <path fill="#fff" d="M0 0H240V240H0Z"/>
    <circle cx="80" cy="99" r="23" fill="none" stroke="#000" strokeWidth="14"/>
    <path d="M177 101H183L197 122H177Z" fill="#000" stroke="#000" strokeWidth="10" strokeLinejoin="round"/>
    <circle cx="70" cy="179" r="35" fill="#000"/>
    <circle cx="180" cy="179" r="35" fill="#000"/>
    </mask>
    <g mask="url(#deployment-specialist-k1)">
    <path d="M28 52H132V156H28Z" fill="currentColor" stroke="currentColor" strokeWidth="22" strokeLinejoin="round"/>
    <path d="M165 86H187L212 121V156H165Z" fill="currentColor" stroke="currentColor" strokeWidth="22" strokeLinejoin="round"/>
    </g>
    <circle cx="70" cy="179" r="18" fill="none" stroke="currentColor" strokeWidth="16"/>
    <circle cx="180" cy="179" r="18" fill="none" stroke="currentColor" strokeWidth="16"/>
    <path d="M24 221L37.8 221M59.64 221L73.44 221M95.28 221L109.08 221M130.92 221L144.72 221M166.56 221L180.36 221M202.2 221L216 221" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const StudySponsor = () => (
  <>
    <mask id="study-sponsor-k1" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
    <path fill="#fff" d="M0 0H240V240H0Z"/>
    <path d="M153.76 48.28Q150.72 36.12 134 36.12Q115 36.12 115 49.8Q115 61.96 134 65Q154.52 68.04 154.52 81.72Q154.52 94.64 134 94.64Q117.28 94.64 113.48 82.48M134 25.48V34.6M134 95.4V104.52" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>
    </mask>
    <g mask="url(#study-sponsor-k1)">
    <circle cx="134" cy="65" r="53" fill="currentColor"/>
    </g>
    <path d="M31 160L31 208" fill="none" stroke="currentColor" strokeWidth="27" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M71 164C88 146 106 161 124 165H150" fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M71 208H146C168 208 186 188 209 156" fill="none" stroke="currentColor" strokeWidth="31" strokeLinecap="round" strokeLinejoin="round"/>
  </>
)

const ROLE_ICONS = {
  'investigator': Investigator,
  'project-manager': ProjectManager,
  'data-manager': DataManager,
  'statistician': Statistician,
  'sensor-developer': SensorDeveloper,
  'biomedical-informatician': BiomedicalInformatician,
  'deployment-specialist': DeploymentSpecialist,
  'study-sponsor': StudySponsor,
}

export default function RoleIcon({ slug, className }) {
  const Art = ROLE_ICONS[slug]
  if (!Art) return null
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <Art />
    </svg>
  )
}

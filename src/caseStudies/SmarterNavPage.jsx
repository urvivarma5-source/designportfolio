// Layout for "Making a Sensor Station Navigable". Every word comes from
// smarterNav.js; every colour and measurement from the `sm-` block in
// global.css, which follows TCTD. See DESIGN.md §4.13 and §11e.
//
// Two kinds of figure, and the difference is where the words live:
//
//   - A DRAWN SHEET writes its own annotations, so it takes a caption and no
//     key. §03's second figure and §04 are these.
//   - A PRODUCT SCREEN has no margin to write in, so it takes numbered pins
//     from tools/smarter-nav-regions.json and a `keys` list that renders as
//     live text under it. §05 and §06 are these.
//   - THE BEFORE AND AFTER CARDS are a third case, since 2026-12-30: pins,
//     but no `keys`, because the seven cards in §02 already ARE the key and
//     carry the same seven numbers. They are also the only figures held off
//     the full column, by `narrow`; see `.sm-fig--narrow` in global.css for
//     why a narrow crop comes out too big rather than too small.
//
// The second kind exists because four of these figures used to be unannotated
// full-page screenshots at 0.82 scale: 3800px of grey that said nothing and
// could not be read. See DESIGN.md §9.24.
//
// EIGHT SECTIONS, not the eleven the library runs. Urvi, 2026-12-30. §03 and
// §04 each carry what used to be two sections, so each has a second lede
// paragraph part way down introducing the half below it.

import { smarterNav } from './smarterNav'
import { shots } from './smarterNavArt'
import {
  Bullets, Chips, Cards, Fig, Hero, Keymap, Metas, NCards, Probs,
  Pull, Section, Specs, Stats, Steps,
} from './smarterParts'
import { Axes, Matrix } from './smarterDiagrams'
import Rich from '../lib/rich'
import SmarterToc, { secId, tocItem as tocOf } from './SmarterToc'

// A lede paragraph that is not the one at the top of a section. Same markup
// Section gives its own, so the two read as one voice.
const Lede = ({ value }) => (
  <div className="sm-lede">
    <p>
      <Rich value={value} />
    </p>
  </div>
)

export default function SmarterNav({ mark }) {
  const { hero, stats, metas, challenge, first, rule, states, scope, situ, why, open } =
    smarterNav

  // The rail down the left. Order is the page's own, so a section added here
  // appears there; `secId` gives both this list and the <section> their
  // anchor, so the two cannot drift apart.
  const chapters = [challenge, first, rule, states, scope, situ, why, open].map(tocOf).filter(Boolean)

  return (
    <article className="sm">
      <SmarterToc items={chapters} />
      <Hero mark={mark} hero={hero} />

      <section className="sm-sec">
        <Stats items={stats} />
        <Metas items={metas} />
      </section>

      <section className="sm-sec" id={secId(challenge)}>
        <Section {...challenge} />
        <Chips label={challenge.flowLabel} items={challenge.flow} />
      </section>

      {/* Seven cards against the seven pins on the sheet. They disagreed
          until 2026-12-30: the seventh, the component's name, was in the
          caption only, so the grid said six and the figure said seven. */}
      <section className="sm-sec" id={secId(first)}>
        <Section {...first} />
        <NCards items={first.problems} />
        <Fig src={shots[first.img]} alt={first.alt} cap={first.cap} narrow />
      </section>

      {/* The split, then the proof you can see it. Two figures. */}
      <section className="sm-sec" id={secId(rule)}>
        <Section {...rule} />
        <Axes {...rule.axes} />
        <Pull label={rule.pullLabel}>{rule.pull}</Pull>
        <Fig src={shots[rule.img]} alt={rule.alt} cap={rule.cap} narrow />
        <Lede value={rule.stepsLede} />
        <Steps items={rule.steps} />
        <Fig src={shots[rule.img2]} alt={rule.alt2} cap={rule.cap2} />
      </section>

      {/* The row spec and the rules table: one handover, one section. */}
      <section className="sm-sec" id={secId(states)}>
        <Section {...states} />
        <Specs items={states.specs} />
        <p className="sm-note">{states.note}</p>
        <Fig src={shots[states.img]} alt={states.alt} cap={states.cap} />
        <Lede value={states.keymapLede} />
        <Keymap groups={states.keymap} />
      </section>

      <section className="sm-sec" id={secId(scope)}>
        <Section {...scope} />
        <Matrix {...scope.matrix} />
        <Cards items={scope.moves} />
        <Fig src={shots[scope.img]} alt={scope.alt} cap={scope.cap} keys={scope.keys} />
      </section>

      <section className="sm-sec" id={secId(situ)}>
        <Section {...situ} />
        {situ.shots.map((s) => (
          <Fig key={s.img} src={shots[s.img]} alt={s.alt} cap={s.cap} keys={s.keys} />
        ))}
      </section>

      <section className="sm-sec" id={secId(why)}>
        <Section {...why} />
        <Probs items={why.items} />
      </section>

      <section className="sm-sec" id={secId(open)}>
        <Section {...open} />
        <Bullets items={open.items} />
      </section>
    </article>
  )
}

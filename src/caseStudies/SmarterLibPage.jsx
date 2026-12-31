// Layout for "A Library You Can Compare Sensors In". Every word comes from
// smarterLib.js; every colour and measurement from the `sm-` block in
// global.css. See DESIGN.md §4.13 and §11e.
//
// The eleven sections run the process in order, which is the brief Urvi set
// on 2026-12-29: requirements, information architecture, design, testing,
// redesign, public demo, impact. Sections are not reorderable without
// breaking that, and §09 only reads as a redesign because §08 sits above it.
//
// The one thing this page adds is `.sm-pair`, the wide-plus-narrow figure row
// in §04: the listing and the filter drawer are one decision seen twice.

import { smarterLib } from './smarterLib'
import { shots } from './smarterLibArt'
import {
  Ask, Bullets, Cards, Hero, Matrix, Metas, NCards, Probs, Pull, Results,
  Roster, Section, Specs, Stats, Steps, Swap, Trace,
} from './smarterParts'
import SmarterToc, { secId, tocItem as tocOf } from './SmarterToc'

const Fig = ({ name, alt, cap }) => (
  <figure className="sm-fig sm-fig--framed">
    <img src={shots[name]} alt={alt} loading="lazy" />
    {cap && <figcaption>{cap}</figcaption>}
  </figure>
)

export default function SmarterLib({ mark }) {
  const { hero, stats, metas, challenge, requirements, ia, browse, compare,
    submit, system, testing, redesign, booth, open } = smarterLib

  // The rail down the left. Order is the page's own, so a section added here
  // appears there; `secId` gives both this list and the <section> their
  // anchor, so the two cannot drift apart.
  const chapters = [challenge, requirements, ia, browse, compare, submit, system, testing, redesign, booth, open].map(tocOf).filter(Boolean)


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
        <Probs items={challenge.jobs} />
        <Pull label={challenge.pullLabel}>{challenge.pull}</Pull>
      </section>

      {/* The research was the team's; the requirements were mine. `Trace`
          says that in three cards so the prose does not have to say it
          twice. Then the eight roles, then the four factors. */}
      <section className="sm-sec" id={secId(requirements)}>
        <Section {...requirements} />
        <Trace items={requirements.trace} />
        <Roster label={requirements.rolesLabel} items={requirements.roles} />
        <Cards items={requirements.factors} />
      </section>

      <section className="sm-sec" id={secId(ia)}>
        <Section {...ia} />
        <Steps items={ia.steps} />
        <Pull label={ia.pullLabel}>{ia.pull}</Pull>
        <Matrix
          cols={ia.matrixCols}
          sharedLabel={ia.matrixLabel}
          shared={ia.matrixShared}
          localLabel={ia.matrixLocalLabel}
          local={ia.matrixLocal}
          note={ia.matrixNote}
        />
        {/* A `sm-lede` paragraph on its own, so the filter taxonomy's
            aside reads at body weight rather than as a caption. */}
        <div className="sm-lede">
          <p>{ia.after}</p>
        </div>
        <Specs items={ia.taxonomy} />
        {ia.shots.map((s) => (
          <Fig key={s.img} name={s.img} alt={s.alt} cap={s.cap} />
        ))}
      </section>

      <section className="sm-sec" id={secId(browse)}>
        <Section {...browse} />
        <NCards items={browse.decisions} />
        <Pull label={browse.pullLabel}>{browse.pull}</Pull>
        <div className="sm-pair">
          {browse.shots.map((s) => (
            <Fig key={s.img} name={s.img} alt={s.alt} cap={s.cap} />
          ))}
        </div>
      </section>

      <section className="sm-sec" id={secId(compare)}>
        <Section {...compare} />
        <NCards items={compare.rules} />
        <Pull label={compare.pullLabel}>{compare.pull}</Pull>
        <Fig name={compare.img} alt={compare.alt} cap={compare.cap} />
      </section>

      <section className="sm-sec" id={secId(submit)}>
        <Section {...submit} />
        {/* The form had its own round of testing, so its findings sit with it
            rather than in §08, which is the library's. */}
        <Pull label={submit.testedLabel}>{submit.tested}</Pull>
        <Cards items={submit.decisions} />
      </section>

      <section className="sm-sec" id={secId(system)}>
        <Section {...system} />
        {system.shots.map((s) => (
          <Fig key={s.img} name={s.img} alt={s.alt} cap={s.cap} />
        ))}
        <p className="sm-card__label">{system.accessLabel}</p>
        <Bullets items={system.access} />
      </section>

      <section className="sm-sec" id={secId(testing)}>
        <Section {...testing} />
        <Stats items={testing.stats} />
        <Results items={testing.tasks} of={testing.panel} />
        <p className="sm-card__label">{testing.strengthsLabel}</p>
        <Bullets items={testing.strengths} />
      </section>

      {/* Only reads as a redesign directly under §08. The shot is the one
          picture on the page that postdates the testing. */}
      <section className="sm-sec" id={secId(redesign)}>
        <Section {...redesign} />
        <Pull label={redesign.pullLabel}>{redesign.pull}</Pull>
        <Swap items={redesign.swap} />
        <NCards items={redesign.changes} />
        <Fig name={redesign.img} alt={redesign.alt} cap={redesign.cap} />
      </section>

      {/* Its own section on purpose: a different population answering
          different questions, so its results must not be folded into the
          panel numbers in §08. */}
      <section className="sm-sec" id={secId(booth)}>
        <Section {...booth} />
        <Probs items={booth.asks} />
        <p className="sm-note">{booth.note}</p>
        <Ask label={booth.statusLabel} body={booth.status} />
      </section>

      <section className="sm-sec" id={secId(open)}>
        <Section {...open} />
        <Specs items={open.status} />
      </section>
    </article>
  )
}

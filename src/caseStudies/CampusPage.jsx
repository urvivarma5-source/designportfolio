// Layout for "Navigating Campus Spaces". Every word comes from campus.js;
// every colour and measurement from the `sm-` and `c-` blocks in global.css.
// See DESIGN.md §11g.
//
// This page is built from smarterParts.jsx. That file is the shared
// case-study kit, not a SMARTER-only one: four studies now draw from it, and
// duplicating four hundred lines of markup and CSS to avoid reusing a prefix
// would be the worse trade. The four pieces this study needs and the kit does
// not have are in campusParts.jsx, with a note on each saying why.
//
// THE ELEVEN SECTIONS ARE THE SOURCE DOCUMENT'S OWN ORDER: problem, method,
// interviews, personas, survey, physical model, visioning, then the two
// concepts. §08 to §11 only read as answers because §01 to §07 put the
// questions; reordering them breaks that.

import { campus } from './campus'
import { shots } from './campusArt'
import { Bullets, Fig, Hero, Metas, NCards, Pull, Section, Specs, Stats, Swap } from './smarterParts'
import { Bars, Insights, Lists, Personas } from './campusParts'
import SmarterToc, { secId, tocItem as tocOf } from './SmarterToc'

/**
 * One activity in the survey: where students go for it, which of those places
 * they like, and what separates a good one from a bad one.
 *
 * Dining is the group that breaks the pattern. It has no favourite or least
 * favourite in the source and no good/bad pair, because the question asked
 * what the school should change instead. `asks` carries that, and the
 * component renders whichever of the two shapes the data has rather than
 * leaving an empty heading where the other would be.
 */
const Activity = ({ g }) => (
  <div className="c-activity">
    <h3 className="c-activity__t">{g.t}</h3>
    <Bars label={g.barsLabel} items={g.bars} />
    {(g.fav || g.least) && (
      <dl className="c-activity__pref">
        {g.fav && (
          <div>
            <dt>Favourites</dt>
            <dd>{g.fav}</dd>
          </div>
        )}
        {g.least && (
          <div>
            <dt>Least favourite</dt>
            <dd>{g.least}</dd>
          </div>
        )}
      </dl>
    )}
    {g.good && (
      <Lists
        cols={[
          { t: 'What makes it good', items: g.good },
          { t: 'What makes it bad', items: g.bad },
        ]}
      />
    )}
    {g.asks && (
      <>
        <p className="sm-card__label">{g.asksLabel}</p>
        <Bullets items={g.asks} />
      </>
    )}
  </div>
)

export default function Campus({ mark }) {
  const { hero, stats, metas, challenge, process, insights, personas, survey,
    model, visioning, registration, find, spaces, buildings } = campus

  // The rail down the left. Order is the page's own, so a section added here
  // appears there; `secId` gives both this list and the <section> their
  // anchor, so the two cannot drift apart.
  const chapters = [challenge, process, insights, personas, survey, model,
    visioning, registration, find, spaces, buildings].map(tocOf).filter(Boolean)

  return (
    <article className="sm c">
      <SmarterToc items={chapters} />
      <Hero mark={mark} hero={hero} />

      <section className="sm-sec">
        <Stats items={stats} />
        <Metas items={metas} />
      </section>

      <section className="sm-sec" id={secId(challenge)}>
        <Section {...challenge} />
        <Pull label={challenge.pullLabel}>{challenge.pull}</Pull>
        <Fig src={shots.photos} alt={challenge.photoAlt} cap={challenge.photoCap} narrow />
      </section>

      <section className="sm-sec" id={secId(process)}>
        <Section {...process} />
        <NCards items={process.steps} />
      </section>

      <section className="sm-sec" id={secId(insights)}>
        <Section {...insights} />
        <Insights items={insights.items} />
      </section>

      <section className="sm-sec" id={secId(personas)}>
        <Section {...personas} />
        <Personas items={personas.items} />
      </section>

      {/* The one section with more data than prose. The two counts at the top
          are the denominator for everything under them, which is why they
          come first and carry "of 53" rather than a percentage. */}
      <section className="sm-sec" id={secId(survey)}>
        <Section {...survey} />
        <div className="c-who">
          <Bars label={survey.whoLabel} items={survey.who} of={53} />
          <Bars label={survey.majorLabel} items={survey.major} of={53} />
        </div>
        <div className="c-activities">
          {survey.groups.map((g) => (
            <Activity g={g} key={g.t} />
          ))}
        </div>
        <Specs items={survey.diningFacts} />
      </section>

      <section className="sm-sec" id={secId(model)}>
        <Section {...model} />
        <Fig src={shots.physicalModel} alt={model.alt} cap={model.cap} />
      </section>

      <section className="sm-sec" id={secId(visioning)}>
        <Section {...visioning} />
        <Fig src={shots.whiteboards} alt={visioning.boardAlt} cap={visioning.boardCap} />
        <NCards items={visioning.visions} />
        <Fig src={shots.visioning} alt={visioning.mapAlt} cap={visioning.mapCap} />
      </section>

      {/* Concept one. `Swap` carries the before and after as a pair, so the
          prose does not have to describe the current screen twice. */}
      <section className="sm-sec" id={secId(registration)}>
        <Section {...registration} />
        <Swap items={registration.swap} />
        <p className="sm-card__label">{registration.findingsLabel}</p>
        <Bullets items={registration.findings} />
        <Fig src={shots.testudoAsis} alt={registration.asIsAlt} cap={registration.asIsCap} narrow />
        <NCards items={registration.features} />
        <Fig src={shots.testudoTobe} alt={registration.toBeAlt} cap={registration.toBeCap} />
      </section>

      <section className="sm-sec" id={secId(find)}>
        <Section {...find} />
        <NCards items={find.problems} />
        <Fig src={shots.umdApp} alt={find.homeAlt} cap={find.homeCap} />
        <Fig src={shots.findASpace} alt={find.currentAlt} cap={find.currentCap} />
        <Fig src={shots.homeScreen} alt={find.newAlt} cap={find.newCap} narrow />
      </section>

      <section className="sm-sec" id={secId(spaces)}>
        <Section {...spaces} />
        <Fig src={shots.food} alt={spaces.foodAlt} cap={spaces.foodCap} />
        <NCards items={spaces.food} />
        <Fig src={shots.studyFinder} alt={spaces.studyAlt} cap={spaces.studyCap} />
        <NCards items={spaces.study} />
      </section>

      <section className="sm-sec" id={secId(buildings)}>
        <Section {...buildings} />
        <Fig src={shots.searchBuilding} alt={buildings.listAlt} cap={buildings.listCap} />
        <NCards items={buildings.rules} />
        <Fig src={shots.mapNav} alt={buildings.mapAlt} cap={buildings.mapCap} />
      </section>
    </article>
  )
}

import Link from "next/link";
import { PrototypePlayer } from "./prototype-player";
import { MedicineSearchScreen, ResultComparison, SearchAnatomy } from "./search-demo";
import { MedicineSearchCover } from "./study-cover";
import styles from "./case-study.module.css";

const behance = "https://www.behance.net/gallery/255793313/Faster-medicine-search-experience";

const workflow = [
  {
    state: "history",
    title: "Start with familiar medicines",
    description: "Previously prescribed medicines give the doctor a starting point before they type.",
  },
  {
    state: "typing",
    title: "Make each match easier to compare",
    description: "The name, strength, and form are easy to pick out while the keyboard takes up space.",
  },
  {
    state: "filtered",
    title: "Narrow the list by form",
    description: "Counts help the doctor choose a filter. Selected chips stay visible and can be removed.",
  },
  {
    state: "manufacturer",
    title: "Give manufacturers their own list",
    description: "The picker holds the longer list of manufacturers so the search panel stays easy to scan.",
  },
] as const;

export function MedicineSearchCaseStudy() {
  return (
    <main className={styles.study}>
      <div className="page-shell">
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <Link className={styles.back} href="/work"><span aria-hidden="true">←</span> All work</Link>
            <p className={styles.kicker}>120 by 80 · Feature deep dive</p>
            <h1>Faster medicine <em>search.</em></h1>
            <p className={styles.lead}>Helping doctors find and compare medicines while the patient is still on the call.</p>
            <a className={styles.textLink} href="#prototype">Watch the prototype <span aria-hidden="true">↓</span></a>
          </div>
          <MedicineSearchCover hero />
        </header>

        <section className={styles.prototype} id="prototype" aria-labelledby="search-prototype-title">
          <div className={styles.prototypeCopy}>
            <h2 id="search-prototype-title">Prototype walkthrough</h2>
            <p id="search-prototype-description">Follow a medicine lookup from the first suggestions through the manufacturer filter, with the patient still in view.</p>
          </div>
          <figure className={styles.prototypeFigure}>
            <PrototypePlayer />
            <figcaption id="search-prototype-caption">12-second silent demo with fictional data.</figcaption>
            <details>
              <summary>Read the walkthrough</summary>
              <ol>
                <li>The doctor opens Add medicine and sees previously prescribed medicines before typing.</li>
                <li>They type DemoMed. The keyboard appears, and results show the name, strength, and dosage form.</li>
                <li>They select Tablet to narrow the results, then open the manufacturer picker.</li>
                <li>They select Example Labs. Two matches remain, and both filters are visible while the call continues.</li>
              </ol>
            </details>
          </figure>
        </section>

        <nav className={styles.jumpNav} aria-label="Case study sections">
          <a href="#problem">The problem</a>
          <a href="#redesign">The redesign</a>
          <a href="#components">Search components</a>
          <a href="#impact">Impact</a>
        </nav>

        <section className={styles.section} id="problem" aria-labelledby="search-problem-title">
          <div className={styles.split}>
            <div>
              <p className={styles.kicker}>The problem</p>
              <h2 id="search-problem-title">The list was long. The moment was short.</h2>
            </div>
            <div className={styles.prose}>
              <p>Picture a doctor mid-consultation. They know what they’re looking for, but the search brings back a list of similar names. The keyboard opens and only a few rows fit. Now they have to work out which result has the right strength and form while the patient is still talking.</p>
              <p>The old search showed a long list before the doctor typed. It also gave familiar medicines the same treatment as everything else. The redesign started with a question I kept coming back to. What does a doctor need to spot in the first few rows?</p>
            </div>
          </div>

          <div className={styles.compareGrid}>
            <figure className={styles.compareCard}>
              <figcaption><h3>Before</h3><p>Similar names, strength and form all on one line.</p></figcaption>
              <ResultComparison redesigned={false} />
            </figure>
            <figure className={`${styles.compareCard} ${styles.compareAfter}`}>
              <figcaption><h3>After</h3><p>Structured details and a marker for familiar medicines.</p></figcaption>
              <ResultComparison redesigned />
            </figure>
          </div>
          <p className={styles.demoNote}>Both examples are recreated with fictional catalog data.</p>
        </section>

        <section className={styles.section} id="redesign" aria-labelledby="search-redesign-title">
          <header className={styles.sectionHeader}>
            <p className={styles.kicker}>The redesign</p>
            <h2 id="search-redesign-title">From opening search to narrowing the list.</h2>
            <p className={styles.prose}>The patient stays in view across the main search states. The details below the call change as the doctor goes from recognizing a familiar medicine to comparing specific matches.</p>
          </header>
          <ol className={styles.steps}>
            {workflow.map(({ state, title, description }) => (
              <li key={state}>
                <figure>
                  <div className={styles.screenStage}><div className={styles.phone}><MedicineSearchScreen state={state} /></div></div>
                  <figcaption>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
          <p className={styles.demoNote}>Screen recreations use fictional medicines, manufacturers, and people.</p>
        </section>

        <section className={styles.components} id="components" aria-labelledby="search-components-title">
          <div>
            <p className={styles.kicker}>Search components</p>
            <h2 id="search-components-title">What a result row has to communicate.</h2>
            <div className={styles.anatomy}><SearchAnatomy /></div>
          </div>
          <dl className={styles.definition}>
            <div><dt>Medicine details</dt><dd>Name and strength stay together. Form and generic name sit below so similar results can be compared without opening each one.</dd></div>
            <div><dt>Prescribing history</dt><dd>The history icon identifies a medicine the doctor has prescribed before.</dd></div>
            <div><dt>Filters and counts</dt><dd>Each chip shows a result count. A filled state and remove mark show which filters are on.</dd></div>
          </dl>
        </section>

        <section className={styles.section} id="impact" aria-labelledby="search-impact-title">
          <div className={styles.split}>
            <div>
              <p className={styles.kicker}>Reported impact</p>
              <h2 id="search-impact-title" className={styles.metric}>20–25% <span>less time to create a prescription</span></h2>
            </div>
            <div className={styles.prose}>
              <p>The published case study reports this reduction in prescription creation time during live consultations. <a href={behance}>Read the Behance case study</a>.</p>
              <p>The keyboard is still my favorite test for this design. When only a few results fit, the information on each row has to earn its place.</p>
              <p>I’d test what happens on the first use with no history, whether the same words in a different order return the same matches, and how a doctor recovers from a search with no results.</p>
            </div>
          </div>
        </section>

        <section className={styles.related} aria-labelledby="search-related-title">
          <div>
            <p className={styles.kicker}>Related case study</p>
            <h2 id="search-related-title">120 by 80</h2>
            <p>See how medicine search fits into the full consultation, from the call to the patient record and prescription.</p>
          </div>
          <Link className={styles.textLink} href="/work/120-by-80">
            Explore the full 120 by 80 case study <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </div>
    </main>
  );
}

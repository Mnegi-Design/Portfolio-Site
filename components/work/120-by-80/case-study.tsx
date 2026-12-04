import Link from "next/link";
import "@fontsource-variable/work-sans/wght.css";
import { DemoScreen } from "./demo-screens";
import { StudyCover } from "./study-cover";
import styles from "./case-study.module.css";

const steps = [
  {
    screen: "call",
    title: "Start with the conversation",
    caption: "Give video the room it needs. Keep patient details and the prescription one tap away.",
  },
  {
    screen: "record",
    title: "Bring the record into view",
    caption: "Reduce the video to make room for notes, active complaints, and vitals. Each summary leads into its history.",
  },
  {
    screen: "search",
    title: "Look up a medicine in the call",
    caption: "Keep the patient visible as the keyboard opens. Show name, strength, and filters within the search panel.",
  },
] as const;

const colors = [
  { name: "Brand", light: "#005950", dark: "#007267" },
  { name: "Surface", light: "#FFFFFF", dark: "#101010" },
  { name: "Error", light: "#E93737", dark: "#E93737" },
] as const;

export function ConsultationCaseStudy() {
  return (
    <main className={styles.study}>
      <div className="page-shell">
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <Link className={styles.backLink} href="/work"><span aria-hidden="true">←</span> All work</Link>
            <p className={styles.eyebrow}>120 by 80 <span aria-hidden="true">/</span> Product design</p>
            <h1>Keeping the patient in view.</h1>
            <p className={styles.lead}>A mobile workspace for doctors to consult, review patient history, and write prescriptions in the same call.</p>
            <a className={styles.heroLink} href="#consultation">See the workflow <span aria-hidden="true">↓</span></a>
          </div>
          <StudyCover hero />
        </header>

        <nav className={styles.jumpNav} aria-label="Case study sections">
          <a href="#problem">The problem</a>
          <a href="#consultation">Consultation</a>
          <a href="#design-system">Design system</a>
        </nav>

        <section className={styles.problem} id="problem" aria-labelledby="problem-title">
          <div>
            <p className={styles.eyebrow}>The problem</p>
            <h2 id="problem-title">Three jobs, one screen.</h2>
          </div>
          <div className={styles.prose}>
            <p>Picture a doctor halfway through a video consult. A patient mentions something that sounds familiar. The doctor wants to check the previous visit, then get back to the conversation without losing their place.</p>
            <p>On a phone, the conversation, patient record, and prescription all compete for room. The design lets the call change size as the doctor moves between talking, checking the record, and writing.</p>
          </div>
        </section>

        <section className={styles.workflow} id="consultation" aria-labelledby="consultation-title">
          <header className={styles.sectionHeader}>
            <div>
              <p className={styles.eyebrow}>Consultation workflow</p>
              <h2 id="consultation-title">From conversation to prescription.</h2>
            </div>
            <p className={styles.demoNote}>Screen recreations · Fictional demo data</p>
          </header>
          <ol className={styles.screenGrid}>
            {steps.map((step, index) => (
              <li key={step.screen}>
                <figure className={styles.screenFigure}>
                  <div className={`${styles.screenStage} ${styles[step.screen]}`}>
                    <div className={styles.screenPhone}><DemoScreen screen={step.screen} /></div>
                  </div>
                  <figcaption className={styles.caption}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <div><h3>{step.title}</h3><p>{step.caption}</p></div>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
          <p className={styles.aside}>The detail I keep coming back to is the keyboard. It’s the moment when screen space is tightest, and the patient is still there.</p>
          <Link className={styles.heroLink} href="/work/medicine-search">
            Explore the Faster Medicine Search case study <span aria-hidden="true">↗</span>
          </Link>
        </section>

        <section className={styles.recovery} aria-labelledby="recovery-title">
          <div className={styles.recoveryCopy}>
            <p className={styles.eyebrow}>Registration edge case</p>
            <h2 id="recovery-title">A clearer way to fix what came back.</h2>
            <div className={styles.prose}>
              <p>When profile review sends an application back, the doctor sees the feedback beside the field that needs attention. The step indicator shows where they are, and the save action applies to the current step.</p>
              <p>The call flow uses the same principle for early disconnection. If the doctor tries to hang up before ringing finishes, the confirmation explains the consequence while they can still decide.</p>
            </div>
          </div>
          <figure className={styles.recoveryFigure}>
            <div className={styles.recoveryPhone}><DemoScreen screen="review" /></div>
            <figcaption>Review feedback sits next to the document that needs replacing.</figcaption>
          </figure>
        </section>

        <section className={styles.system} id="design-system" aria-labelledby="system-title">
          <header className={styles.systemHeader}>
            <p className={styles.eyebrow}>Design system</p>
            <h2 id="system-title">Tokens and components behind the workflow.</h2>
            <p>The Figma system separates raw values from the jobs they do in the interface. The call, forms, and search use shared patterns across different states.</p>
          </header>

          <div className={styles.systemGrid}>
            <div className={styles.systemCard}>
              <h3>Semantic color</h3>
              <p>28 color tokens across Default and Dark modes. Here are three of the roles.</p>
              <table className={styles.swatches}>
                <thead><tr><th scope="col">Role</th><th scope="col">Default</th><th scope="col">Dark</th></tr></thead>
                <tbody>
                  {colors.map(({ name, light, dark }) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td><span className={styles.swatch} style={{ backgroundColor: light }} />{light}</td>
                      <td><span className={styles.swatch} style={{ backgroundColor: dark }} />{dark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.systemCard}>
              <h3>Type and spacing</h3>
              <p>Work Sans carries the hierarchy from section headings to form labels.</p>
              <div className={styles.specimen} aria-hidden="true">
                <span>Aa</span><div><b>Patient details</b><small>Review the previous visit</small></div>
              </div>
              <p className={styles.specimenNote}>Paragraph styles from 12 to 18 px · Spacing steps start at 4, 8, and 12 px.</p>
            </div>
            <div className={styles.systemCard}>
              <h3>Input states</h3>
              <p>Labels, outlines, and error text are separate parts that can be reused across forms.</p>
              <div className={styles.inputSpecimens}>
                <div><span>Default</span><b>Search medicine</b></div>
                <div><span>Focused</span><b>DemoMed <i aria-hidden="true" /></b></div>
                <div><span>Error</span><b>Replace document</b><small>Use a clearer file.</small></div>
              </div>
            </div>
          </div>

          <p className={styles.systemNote}><b>Variants make the workflow explicit.</b> The call component has full- and half-height variants, with controls shown or hidden. Registration reuses a stepper with active and completed states.</p>
        </section>

        <section className={styles.closing} aria-labelledby="closing-title">
          <div>
            <p className={styles.eyebrow}>Takeaway</p>
            <h2 id="closing-title">Draw the interruptions.</h2>
          </div>
          <div className={styles.prose}>
            <p>The final design gives doctors a place to read, a place to write, and a way to keep the conversation in view through both. A keyboard opening or a call ending early is where I’d look first to see if that design holds up.</p>
            <Link className={styles.backLink} href="/work"><span aria-hidden="true">←</span> Back to all work</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

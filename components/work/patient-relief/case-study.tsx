import Image from "next/image";
import Link from "next/link";
import dashboard from "@/docs/patient-relief/dashboard.jpg";
import patientCase from "@/docs/patient-relief/patient-case.jpg";
import patientSearch from "@/docs/patient-relief/patient-search.jpg";
import welcomeCall from "@/docs/patient-relief/welcome-call.jpg";
import type { Project } from "@/lib/projects";
import styles from "./case-study.module.css";

const steps = [
  {
    title: "Find the right patient",
    summary: "Search by name or ID gets an executive to a known patient. Assignment and compliance filters help narrow a longer list. Each row brings ownership, relief status, the last interaction, and the callback reminder together.",
    image: patientSearch,
    alt: "Patient search with example records, assignment, status, and reminder columns, plus a pagination control.",
    caption: "Patient Search keeps filters and the record count visible alongside the list.",
  },
  {
    title: "Rebuild the context before calling",
    summary: "Anaya’s case puts the callback reminder next to her case progress. The latest consultation has its own date, doctor, and prescription entry. Case discussions show who called and what they recorded.",
    detail: "The next follow-up visit date describes the visit plan. The callback reminder tells the team when to reach out. Showing both gives the executive the date they need for each action.",
    image: patientCase,
    alt: "Fictional patient case with relief progress, linked visits, a callback reminder, and discussion history.",
    caption: "Case and visit summaries sit side by side, with the discussion history below.",
  },
  {
    title: "Record what happens next",
    summary: "In a welcome or status call, the executive records the conversation and sets the next action. Grouped questions help them track what they’ve covered. Case status, escalation, notes, and reminders capture decisions such as arranging a callback or recording an opt-out.",
    image: welcomeCall,
    alt: "Welcome-call form with selected ratings, case status controls, and three of three questions answered.",
    caption: "The sample welcome call has all questions answered. Required follow-up details still need to be entered before completion.",
  },
  {
    title: "See where the team needs attention",
    summary: "A manager selects a period to review visits, contact activity, cases, and follow-ups. Supported per-executive visit metrics carry the executive and date range into Patient Search. Visits and unique patients use different counts, so the search can show fewer rows.",
    detail: "The report keeps counts alongside percentages. Case shares use total cases. Contact shares use the corresponding patient population. When the denominator is unavailable, the report shows a dash.",
    image: dashboard,
    alt: "Team reporting dashboard with a date range, workload cards, and panels for visits, contact status, and case outcomes.",
    caption: "The reporting dashboard connects workload, contact, and follow-up measures for the same period.",
  },
] as const;

const contributions = [
  {
    title: "Patient list and pagination",
    description: "I refined the shared pagination component and connected the patient list to a row-count summary. Page and rows-per-page controls keep their URL state.",
    skills: "Responsive layout · Reusable React components",
  },
  {
    title: "Case and visit summaries",
    description: "I reworked the summary cards, gave relief progress a labelled bar, and arranged the latest visit details in a list people can scan.",
    skills: "Information hierarchy · React · Tailwind CSS",
  },
  {
    title: "Case navigation and call controls",
    description: "I refined how active and closed cases connect to linked visits and history tabs. I also worked on question presentation, keyboard focus, and the selected states of rating controls.",
    skills: "Interaction design · React state · Accessible controls",
  },
  {
    title: "Reporting dashboard prototype",
    description: "I built an overview with a date range, summary metrics, and a per-executive comparison table. I shaped the sample data around the reporting contract to test how the views would fit together.",
    skills: "Dashboard design · TypeScript · Data modelling",
  },
] as const;

export function PatientReliefCaseStudy({ project }: { project: Project }) {
  return (
    <main className={styles.study}>
      <div className="page-shell">
        <header className={styles.hero}>
          <div>
            <Link href="/work" className={styles.back}><span aria-hidden="true">←</span> All work</Link>
            <p className={styles.label}>Healthcare operations</p>
            <h1>Patient <em>Relief.</em></h1>
            <p className={styles.lead}>Helping care teams follow up after a consultation.</p>
            <dl className={styles.projectDetails}>
              <div><dt>Project</dt><dd>{project.client} · {project.year}</dd></div>
              <div><dt>My role</dt><dd>{project.role}</dd></div>
            </dl>
          </div>
          <figure className={styles.heroFigure}>
            <div className={styles.heroScreen}>
              <Image
                src={patientCase}
                alt="Patient Relief case overview with a progress bar, the next callback, and recent case discussions."
                sizes="(max-width: 800px) 86vw, 53vw"
                loading="eager"
              />
            </div>
            <figcaption>Patient Relief workspace shown with fictional records.</figcaption>
          </figure>
        </header>

        <nav className={styles.jumpNav} aria-label="Patient Relief case study sections">
          <a href="#problem">The problem</a>
          <a href="#workflow">The workflow</a>
          <a href="#contributions">My contributions</a>
          <a href="#outcome">Outcome</a>
        </nav>

        <section className={`${styles.section} ${styles.split}`} id="problem" aria-labelledby="relief-problem-title">
          <div>
            <p className={styles.label}>The problem</p>
            <h2 id="relief-problem-title">What does the next person need to know?</h2>
          </div>
          <div className={styles.prose}>
            <p>Imagine an executive opening a record before a follow-up call. The latest visit has a doctor’s follow-up date. A previous call has a separate callback reminder. The patient may have several cases. The executive needs to know which case they’re handling, who owns it, and what was agreed last time.</p>
            <p>A visit records a consultation. A case groups the work on an ongoing issue. An interaction records a conversation or an attempt to reach someone. Patient Relief brings those details together so the executive can work out the next step and the manager can understand the work behind a dashboard count.</p>
          </div>
          <div className={styles.userStories}>
            <div><p className={styles.label}>Patient Relief executive</p><p>I want to find my patient, see their case and prior contact, and record what happens next so the next call can pick up where this one left off.</p></div>
            <div><p className={styles.label}>Team lead</p><p>I want to see workload and follow-up outcomes for a period so I can understand where the team needs attention.</p></div>
          </div>
        </section>

        <section className={styles.section} id="workflow" aria-labelledby="relief-workflow-title">
          <div className={styles.split}>
            <h2 id="relief-workflow-title">From patient search to follow-up.</h2>
            <p className={styles.prose}>Follow Anaya Sample, a fictional patient whose case has two linked visits and a scheduled callback. The dashboard shows how a manager can review the same workflow across the team.</p>
          </div>
          <ol className={styles.steps} role="list">
            {steps.map((step) => (
              <li className={styles.step} key={step.title}>
                <div className={styles.stepCopy}>
                  <h3>{step.title}</h3>
                  <p>{step.summary}</p>
                  {"detail" in step && <p>{step.detail}</p>}
                </div>
                <figure className={styles.screen}>
                  <a href={step.image.src} target="_blank" rel="noopener" aria-label={`Open full-size screenshot for “${step.title}” (new tab)`}>
                    <Image src={step.image} alt={step.alt} sizes="(max-width: 800px) 92vw, 65vw" />
                    <span className={styles.fullSize} aria-hidden="true">Full size ↗</span>
                  </a>
                  <figcaption>{step.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} id="contributions" aria-labelledby="relief-contributions-title">
          <div className={styles.split}>
            <h2 id="relief-contributions-title">What I contributed.</h2>
            <div className={styles.prose}>
              <p>I worked on the design and directly in the frontend, refining the patient list, case details, and call experience. I also built a reporting prototype. The screenshots show the wider team’s implementation, including the dashboard’s API integration and drill-down rules.</p>
            </div>
          </div>
          <div className={styles.contributions}>
            {contributions.map(({ title, description, skills }) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
                <p className={styles.skills}>{skills}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.split}`} id="outcome" aria-labelledby="relief-outcome-title">
          <div>
            <p className={styles.label}>Outcome</p>
            <h2 id="relief-outcome-title">Give the next call a starting point.</h2>
          </div>
          <div className={styles.prose}>
            <p>An executive can find a patient, read what happened in their case, and document the next action. A manager can review that work across the team and open supported patient groups to investigate.</p>
            <p>I’d evaluate the workflow by asking an executive to pick up an unfamiliar case, identify the next action, and log a follow-up. I’d track time to find the next action, missed reminders, and incorrect case selection. Measured changes in handling time, patient reach, and revisit rates remain unverified.</p>
            <Link href="/work" className={styles.back}><span aria-hidden="true">←</span> Back to all work</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

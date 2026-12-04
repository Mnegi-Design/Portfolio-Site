import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./demo-screens.module.css";

type Screen = "call" | "record" | "search" | "review";

const descriptions: Record<Screen, string> = {
  call: "Demo video consultation with a large patient feed, a smaller doctor self-view, and shortcuts to the patient record and prescription.",
  record: "Demo patient record under a compact video call. It shows a recent note, active complaints, and sample vitals with a prescription action at the bottom.",
  search: "Demo medicine search under a compact video call. The keyboard is open, and the results can be narrowed by dosage form or manufacturer.",
  review: "Demo registration correction screen. A three-step indicator marks Personal details, and an admin comment beside the upload field requests a clearer document.",
};

function StatusBar() {
  return (
    <div className={styles.status}>
      <b>9:41</b>
      <span className={styles.statusIcons}>
        <svg viewBox="0 0 36 12" fill="currentColor" width="36" height="12">
          <path d="M1 8h2v3H1zm3-2h2v5H4zm3-2h2v7H7zm3-2h2v9h-2z" />
          <path d="M15 4a7 7 0 0 1 10 0l-1 1a5.5 5.5 0 0 0-8 0zm2 2a4.3 4.3 0 0 1 6 0l-1 1a3 3 0 0 0-4 0zm2 2a1.5 1.5 0 0 1 2 0l-1 1z" />
          <rect x="27" y="3" width="8" height="6" rx="1" fill="none" stroke="currentColor" />
          <rect x="28.5" y="4.5" width="5" height="3" rx=".5" />
          <path d="M35.5 5h.5v2h-.5z" />
        </svg>
      </span>
    </div>
  );
}

export function DemoCall({ compact, priority = false }: { compact: boolean; priority?: boolean }) {
  return (
    <div className={compact ? styles.callCompact : styles.call}>
      <div className={styles.patientVideo}>
        <Image
          alt=""
          src="/work/120-by-80/demo-patient.webp"
          fill
          unoptimized
          preload={priority}
        />
      </div>
      <div className={styles.callInfo}>
        <i />
        <span>Video consultation</span>
      </div>
      <div className={styles.selfView}>
        <Image alt="" src="/work/120-by-80/demo-doctor.webp" fill unoptimized />
      </div>
      <span className={styles.endCall}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M3.2 13.9c-1 0-1.8-.8-1.8-1.8 0-.7.3-1.2.7-1.6a15.6 15.6 0 0 1 19.8 0c.4.4.7 1 .7 1.6 0 1-.8 1.8-1.8 1.8l-3-.1a1.5 1.5 0 0 1-1.4-1.5v-1.6a12.6 12.6 0 0 0-8.8 0v1.6c0 .8-.6 1.4-1.4 1.5z" />
        </svg>
      </span>
    </div>
  );
}

function PatientRecord() {
  return (
    <div className={styles.record}>
      <div className={styles.recordHeader}>
        <div className={styles.avatar}>MD</div>
        <div>
          <b>Mira Das</b>
          <small>Demo patient · Last visit 2 weeks ago</small>
        </div>
      </div>
      <div className={styles.recordSection}>
        <strong>Doctor notes</strong>
        <p>Discussed the symptom diary and reviewed the documents from the last visit.</p>
        <span className={styles.detailAction}>View all notes</span>
      </div>
      <div className={styles.recordSection}>
        <strong>Active complaints</strong>
        <p>Intermittent headache<br />Tiredness this week</p>
        <span className={styles.detailAction}>See details</span>
      </div>
      <div className={styles.recordSection}>
        <strong>Vitals</strong>
        <div className={styles.vitals}><span>118/78 mmHg</span><span>72 bpm</span></div>
        <span className={styles.detailAction}>See history</span>
      </div>
    </div>
  );
}

export function DemoKeyboard() {
  return (
    <div className={styles.keyboard}>
      {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row) => (
        <div className={styles.keyRow} key={row}>
          {[...row].map((key) => <span key={key}>{key}</span>)}
        </div>
      ))}
      <div className={styles.keyRow}>
        <span>123</span>
        <span className={styles.spaceKey}>space</span>
        <span className={styles.enterKey}>Search</span>
      </div>
    </div>
  );
}

function MedicineSearch() {
  return (
    <div className={styles.search}>
      <div className={styles.searchBody}>
        <strong>Add medicine</strong>
        <div className={styles.query}><span>DemoMed</span><span>×</span></div>
        <div className={styles.chips}><span>Tablet (2)</span><span>Capsule (1)</span><span>Manufacturer</span></div>
        <div className={styles.result}><b>DemoMed A</b><small>Tablet · 50 mg · Fictional catalog</small></div>
        <div className={styles.result}><b>DemoMed B</b><small>Tablet · 100 mg · Fictional catalog</small></div>
        <div className={styles.result}><b>DemoMed C</b><small>Capsule · 25 mg · Fictional catalog</small></div>
      </div>
      <DemoKeyboard />
    </div>
  );
}

function RegistrationReview() {
  return (
    <div className={styles.review}>
      <div className={styles.reviewTitle}><span>‹</span> Fix review concerns</div>
      <div className={styles.stepper}>
        {["Personal", "Education", "Professional"].map((step, index) => (
          <div key={step}><span>{step}</span><b>{index + 1}</b></div>
        ))}
      </div>
      <div className={styles.fields}>
        <div className={styles.field}><b>Full name</b><span>Dr. Neha Sen</span></div>
        <div className={styles.fieldRow}>
          <div className={styles.field}><b>Date of birth</b><span>DD/MM/YYYY</span></div>
          <div className={styles.field}><b>City</b><span>Demo city</span></div>
        </div>
        <div className={styles.field}><b>ID proof</b><span className={styles.fieldError}>demo-document.pdf</span></div>
        <div className={styles.feedback}><b>Admin comment</b><p>Please upload a clearer copy with all four corners visible.</p></div>
        <span className={styles.secondaryAction}>Replace document</span>
      </div>
      <div className={styles.reviewFooter}><span className={styles.action}>Save personal details</span></div>
    </div>
  );
}

export function DemoPhone({ children, label, motion }: { children: ReactNode; label?: string; motion?: "reveal" | "interactive" }) {
  return <div className={`${styles.frame}${motion ? ` ${styles[motion]}` : ""}`} role={label ? "img" : undefined} aria-label={label}><div aria-hidden="true" className={styles.display}><StatusBar />{children}</div></div>;
}

export function DemoScreen({ screen, decorative = false, priority = false, motion }: {
  screen: Screen;
  decorative?: boolean;
  priority?: boolean;
  motion?: "reveal" | "interactive";
}) {
  return (
    <DemoPhone label={decorative ? undefined : descriptions[screen]} motion={motion}>
      {screen !== "review" && <DemoCall compact={screen !== "call"} priority={priority} />}
      {screen === "call" && <div className={styles.callActions}><span>Patient details</span><span>Prescription</span></div>}
      {screen === "record" && <><PatientRecord /><span className={styles.action}>Prescription</span></>}
      {screen === "search" && <MedicineSearch />}
      {screen === "review" && <RegistrationReview />}
    </DemoPhone>
  );
}

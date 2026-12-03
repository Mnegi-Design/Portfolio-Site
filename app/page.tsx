import Link from "next/link";
import "@fontsource-variable/work-sans/wght.css";
import { HeroPhotos } from "@/components/home/hero-photos";
import { ProjectPreview } from "@/components/home/project-preview";
import { WorkEntrance } from "@/components/home/scroll-reveal";
import { DemoScreen } from "@/components/work/120-by-80/demo-screens";
import { contact, experience, site } from "@/lib/site";
import styles from "@/components/home/home.module.css";

export default function Home() {
  return (
    <main className={styles.home}>
      <div className={styles.arrival} aria-hidden="true">
        <span className={styles.arrivalName}>Manohar <em>Negi</em></span>
        <span className={styles.arrivalPlace}>{site.location}</span>
      </div>
      <div className={styles.readingLine} aria-hidden="true" />
      <section className={`page-shell ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>{site.role}</p>
          <h1 id="home-title">Manohar <span>Negi</span></h1>
          <p className={styles.intro}>I design digital experiences across healthcare, technology, and the social sector.</p>
          <p className={styles.location}>Based in {site.location}</p>
          <a className={styles.heroLink} href="#selected-work">
            <span aria-hidden="true">↓</span> View selected work
          </a>
        </div>
        <HeroPhotos />
      </section>

      <div className="page-shell">
        <section className={styles.experience} aria-labelledby="experience-title">
          <h2 className={styles.kicker} id="experience-title">Places I’ve worked</h2>
          <ul>
            {experience.map(({ company }) => <li key={company}>{company}</li>)}
          </ul>
        </section>
      </div>

      <WorkEntrance>
        <DemoScreen screen="record" decorative motion="reveal" />
      </WorkEntrance>

      <section className={styles.work} id="selected-work" aria-labelledby="work-title" tabIndex={-1}>
        <div className="page-shell">
          <h2 className={styles.kicker} id="work-title">Selected work</h2>
          <ProjectPreview>
            <div className={styles.projectCopy}>
              <p className={styles.kicker}>Mobile product design</p>
              <h3 id="featured-title">120 by 80</h3>
              <p className={styles.projectStatement}>Keeping the patient <em>in view.</em></p>
              <p className={styles.projectDescription} id="featured-summary">A workspace for doctors to consult, review patient history, and write prescriptions in the same call.</p>
              <span className={styles.previewLink} id="preview-project">Preview case study <span aria-hidden="true">↗</span></span>
            </div>
            <div className={styles.projectVisual} aria-hidden="true">
              <div className={styles.revealPhone}><DemoScreen screen="record" decorative /></div>
            </div>
          </ProjectPreview>
        </div>
      </section>

      <section className={`page-shell ${styles.closing}`} aria-labelledby="closing-title">
        <div>
          <p className={styles.kicker}>About me</p>
          <h2 id="closing-title">How I work</h2>
          <p>{site.approach}</p>
          <Link href="/about" className="text-link">More about me</Link>
        </div>
        <div>
          <p className={styles.kicker}>Contact</p>
          <h2>Let’s talk</h2>
          <a href={contact.href} className="text-link">{contact.label}</a>
        </div>
      </section>
    </main>
  );
}

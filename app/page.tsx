import Image from "next/image";
import { ApproachReveal } from "@/components/home/approach-reveal";
import { DesignPlayground } from "@/components/home/design-playground";
import { HeroPhotos } from "@/components/home/hero-photos";
import { HeroTypingLine } from "@/components/home/hero-typing-line";
import { MountainMark } from "@/components/home/mountain-mark";
import { MountainValley } from "@/components/home/mountain-valley";
import { PersonalFilm } from "@/components/home/personal-film";
import { Recommendations } from "@/components/home/recommendations";
import { ToolsStrip } from "@/components/home/tools-strip";
import { WorkspaceTabs } from "@/components/home/workspace-tabs";
import { ProjectCard, ProjectCover } from "@/components/work/project-card";
import { personalSketches } from "@/lib/home";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";
import styles from "@/components/home/personal-home.module.css";

const resumeUrl = "/manohar-negi-resume.pdf";
const selectedProjectSlugs = new Set(["120-by-80", "medicine-search", "patient-relief"]);
const selectedProjects = projects.filter(({ slug }) => selectedProjectSlugs.has(slug));

export default function Home() {
  return (
    <main id="main-content" className={styles.home}>
      <section className={`page-shell ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <h1 id="home-title" aria-label="I design with care.">
            <span className={styles.headingLead}>
              I design
              <svg className={styles.roleArrow} viewBox="0 0 64 54" preserveAspectRatio="none" fill="none" aria-hidden="true">
                <path d="M3 48c12 2 25-3 35-13 8-8 13-17 20-29M44 11c5-3 10-4 14-5 1 6 0 12-1 17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span><br />
            <HeroTypingLine />
          </h1>
          <p className={styles.heroRole}>{site.role}<br />from the Himalayas<br />to the world</p>
          <p className={styles.heroDescription}>I design dashboards, web apps, and mobile apps for B2B and B2C. User research and data help me make precise design decisions, and design systems keep the experience consistent across screens.</p>
          <div className={styles.heroActions}>
            <a href="#selected-work" className={styles.primaryLink}>Explore my work</a>
            <details className={styles.resumeActions}>
              <summary className={styles.secondaryButton}>Résumé</summary>
              <div className={styles.resumePanel}>
                <a href={resumeUrl} target="_blank" rel="noopener">View PDF <span aria-hidden="true">↗</span></a>
                <a href={resumeUrl} download="Manohar Negi Resume.pdf">Download PDF <span aria-hidden="true">↓</span></a>
              </div>
            </details>
          </div>
        </div>
        <HeroPhotos />
      </section>
      <ApproachReveal />
      <ToolsStrip />
      <div className={styles.mountainJourney}>
        <MountainValley />
        <div className={styles.workAnchor} id="selected-work" tabIndex={-1} aria-labelledby="work-title" />
        <section className={styles.work} aria-labelledby="work-title">
          <div className={`page-shell ${styles.workInner}`}>
            <div><p className={styles.kicker}>Where care takes shape</p><h2 id="work-title">Thoughtful work.<br /><em>Human stories.</em></h2></div>
            <div className={styles.workProjects}>
              {selectedProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}
            </div>
          </div>
          <div className={`page-shell ${styles.workBottom}`}><span>Research, empathy, and attention to the little things.</span><a href="#workspace">Explore my workspace</a></div>
        </section>
      </div>
      <WorkspaceTabs boards={selectedProjects.map((project) => ({
        slug: project.slug,
        title: project.title,
        note: project.outcome,
        cover: <ProjectCover project={project} />,
      }))} />
      <DesignPlayground />
      <section className={`page-shell ${styles.story}`} id="my-story" aria-labelledby="story-title">
        <div className={styles.storyHeading}><p className={styles.kicker}>The person behind the pixels</p><h2 id="story-title">Where I’m from.<br /><em>What stays with me.</em></h2></div>
        <div className={styles.storyGrid}>
          <figure className={styles.storyPhoto}><div><Image src="/images/about/manohar-hiking.jpg" alt="Manohar with a hiking backpack, giving two thumbs up on a mountain trail" fill sizes="(max-width: 760px) 90vw, 35vw" /></div><figcaption>A little closer to the mountains. A little more myself.</figcaption></figure>
          <div className={styles.storyCopy}>
            <article><p className={styles.storyLabel}>My roots</p><h3>Home is a feeling I carry.</h3><p>I’m based in Dehradun, with my roots in Tehri Garhwal. The Himalayas, my mom, and memories of our old family home are part of what makes that place home for me.</p></article>
            <article><p className={styles.storyLabel}>My way of seeing</p><h3>Before pixels, there was paper.</h3><p>My background is in Fine Arts, and I still love to sketch. Drawing, designing, and editing a video are different ways I make sense of an idea and tell its story.</p></article>
            <article><p className={styles.storyLabel}>Away from the desk</p><h3>A little movement. A fresh perspective.</h3><p>A game of cricket, a workout, time in the mountains. These are a few of the things I enjoy when I step away from a screen.</p></article>
          </div>
        </div>
        {personalSketches.length > 0 && <section className={styles.sketches} aria-labelledby="sketch-title"><p className={styles.kicker}>From my sketchbook</p><h3 id="sketch-title">Still thinking on paper.</h3><div>{personalSketches.map(sketch => <figure key={sketch.src}><Image src={sketch.src} alt={sketch.alt} width={800} height={800} sizes="(max-width: 760px) 90vw, 40vw" /><figcaption>{sketch.caption}</figcaption></figure>)}</div></section>}
        <div className={styles.storyMedia}>
          <figure className={`${styles.storyPhoto} ${styles.perspectivePhoto}`}>
            <div>
              <Image
                src="/images/about/manohar-mountain-view.jpg"
                alt="Manohar at a rocky viewpoint overlooking the mountains"
                fill
                sizes="(max-width: 620px) 90vw, 350px"
              />
            </div>
            <figcaption>My kind of perspective</figcaption>
          </figure>
          <PersonalFilm />
        </div>
        <div className={styles.signoff}><MountainMark /><p>Different things I make.<br /><em>The same care I bring.</em></p><span>Manohar Negi</span></div>
      </section>
      <Recommendations />
    </main>
  );
}

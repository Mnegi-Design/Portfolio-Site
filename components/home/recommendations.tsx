import Image from "next/image";
import apurvaCompact from "@/public/images/recommendations/apurva-bhandari-compact.jpg";
import apurva from "@/public/images/recommendations/apurva-bhandari.jpg";
import divyeshCompact from "@/public/images/recommendations/divyesh-sharma-compact.jpg";
import divyesh from "@/public/images/recommendations/divyesh-sharma.jpg";
import { site } from "@/lib/site";
import styles from "./recommendations.module.css";

const recommendations = [
  {
    screenshot: divyesh,
    compact: divyeshCompact,
    description: "Divyesh Sharma recommends Manohar for his creativity, attention to detail, ability to simplify complex ideas, and teamwork.",
  },
  {
    screenshot: apurva,
    compact: apurvaCompact,
    description: "Apurva Bhandari recommends Manohar for shaping ST MOVE and ST HUGE, bringing clarity and empathy to design, and collaborating thoughtfully.",
  },
];

export function Recommendations() {
  return (
    <section className="page-shell" id="recommendations" aria-labelledby="recommendations-title">
      <div className={styles.inner}>
        <h2 className={styles.heading} id="recommendations-title">
          From people I’ve <em>worked with.</em>
        </h2>
        <ul className={styles.cards} role="list">
          {recommendations.map(({ screenshot, compact, description }) => (
            <li className={styles.card} key={screenshot.src}>
              <a href={site.linkedinPublicProfile}>
                <picture>
                  <source media="(max-width: 600px)" srcSet={compact.src} width={compact.width} height={compact.height} />
                  <Image src={screenshot} alt={description} unoptimized />
                </picture>
                <span className={styles.cardAction}>View on LinkedIn <span aria-hidden="true">↗</span></span>
              </a>
            </li>
          ))}
        </ul>
        <a className="text-link" href={site.linkedinPublicProfile}>
          More on LinkedIn <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

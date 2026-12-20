import type { CSSProperties } from "react";
import styles from "./personal-home.module.css";

const wideLines = ["Designing across industries,", "from healthcare to technology", "and the social sector."];
const compactLines = ["Designing across", "industries,", "from healthcare", "to technology", wideLines[2]];
const industries = /(healthcare|technology|social sector)/;

function RevealLines({ lines, className }: { lines: string[]; className: string }) {
  const lineRange = 100 / lines.length;

  return (
    <div className={`${styles.approachLines} ${className}`} aria-hidden="true">
      {lines.map((line, lineIndex) => {
        const start = lineIndex * lineRange;
        const letterRange = lineRange * .68 / line.length;
        const lineStyle = {
          "--line-start": `${start}%`,
          "--exit-start": `${start + lineRange * .84}%`,
          "--exit-end": `${start + lineRange}%`,
        } as CSSProperties;
        let letterIndex = 0;

        return (
          <span key={line} className={styles.approachLine} style={lineStyle}>
            <span className={styles.approachPreview}>{line}</span>
            {line.split(industries).map((part, partIndex) => (
              <span key={partIndex} className={industries.test(part) ? styles.approachIndustry : undefined}>
                {Array.from(part, (letter) => {
                  const index = letterIndex++;
                  if (letter === " ") return " ";

                  const revealAt = start + index * letterRange;
                  const revealStyle = {
                    "--letter-start": `${revealAt}%`,
                    "--letter-end": `${revealAt + letterRange}%`,
                  } as CSSProperties;

                  return <span key={index} className={styles.approachLetter} style={revealStyle}>{letter}</span>;
                })}
              </span>
            ))}
          </span>
        );
      })}
    </div>
  );
}

export function ApproachReveal() {
  return (
    <section className={`page-shell ${styles.approach}`} id="industry-approach" aria-label="Design approach">
      <div className={styles.approachStage}>
        <p className={styles.approachDescription}>{wideLines.join(" ")}</p>
        <RevealLines lines={wideLines} className={styles.approachWide} />
        <RevealLines lines={compactLines} className={styles.approachCompact} />
      </div>
    </section>
  );
}

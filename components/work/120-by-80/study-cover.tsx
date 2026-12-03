import { DemoScreen } from "./demo-screens";
import styles from "./case-study.module.css";

export function StudyCover({ hero = false }: { hero?: boolean }) {
  return (
    <div className={`${styles.cover} ${hero ? styles.heroCover : styles.cardCover}`} aria-hidden="true">
      <div className={styles.wordmark}><span>120</span><span><i>by</i>80</span></div>
      <div className={styles.coverBack}><DemoScreen screen="call" decorative /></div>
      <div className={styles.coverFront}><DemoScreen screen="search" decorative priority={hero} /></div>
    </div>
  );
}

import { SearchCloseup } from "./search-demo";
import styles from "./case-study.module.css";

export function MedicineSearchCover({ hero = false }: { hero?: boolean }) {
  return (
    <div className={`${styles.cover} ${hero ? styles.heroCover : styles.cardCover}`} aria-hidden="true">
      <p>120 by 80</p>
      <div className={styles.coverTitle}>Medicine<br /><i>search.</i></div>
      <div className={styles.coverResults}><SearchCloseup /></div>
    </div>
  );
}

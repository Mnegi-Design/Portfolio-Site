import Image from "next/image";
import patientCase from "@/docs/patient-relief/patient-case.jpg";
import styles from "./case-study.module.css";

export function PatientReliefCover() {
  return (
    <div className={styles.cover} aria-hidden="true">
      <Image
        src={patientCase}
        alt=""
        sizes="(max-width: 760px) 78vw, (max-width: 1100px) 39vw, 560px"
      />
    </div>
  );
}

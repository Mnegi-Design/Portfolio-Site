import styles from "./personal-home.module.css";

// A short, continuous descent. CSS scroll animation enhances a static scene.
export function MountainValley() {
  return (
    <div className={styles.valley} aria-hidden="true">
      <div className={styles.valleyNote}><span>A little of where I come from.</span><span>A little of how I see.</span></div>
      <svg className={styles.farRidge} viewBox="0 0 1440 600" preserveAspectRatio="none" fill="none">
        <path d="M0 340 85 289 150 305 262 173 310 206 415 85 500 179 538 159 655 281 734 222 823 112 885 175 982 63 1105 210 1160 191 1290 306 1440 241V600H0Z" fill="#d7d8cb" />
        <path d="m310 206 105-121-19 131 41-39 63 2M885 175l97-112-22 140 40-39 105 46" stroke="#f5f4f0" strokeWidth="2" opacity=".7" />
      </svg>
      <svg className={styles.middleRidge} viewBox="0 0 1440 600" preserveAspectRatio="none" fill="none">
        <path d="M0 169 103 209 205 175 310 275 408 252 539 379 666 412 802 355 935 273 1042 299 1150 196 1262 225 1360 146 1440 164V600H0Z" fill="#94a294" />
        <path d="m0 209 106 42 96-27 108 91 95-18 133 118M1440 204l-79-18-98 81-110-28-105 106-110-29-130 78" stroke="#c3cbbd" strokeWidth="1.5" />
      </svg>
      <svg className={styles.nearRidge} viewBox="0 0 1440 600" preserveAspectRatio="none" fill="none">
        <path d="M0 268c114-25 170 61 263 93 120 42 150 132 310 147 119 12 209-21 304-85 87-59 152-33 244-102 119-89 225-90 319-68V600H0Z" fill="#536e60" />
        <path d="M0 304c112-12 159 63 257 96 129 44 164 120 310 136M1440 290c-99-22-193 9-295 76-95 63-150 48-241 104" stroke="#94a994" strokeWidth="1.5" />
        <path d="M0 337c114 0 166 69 254 100M1440 326c-91-17-183 11-283 78" stroke="#94a994" opacity=".5" />
      </svg>
      <svg className={styles.valleyFloor} viewBox="0 0 1440 600" preserveAspectRatio="none">
        <path d="M0 425c201-27 310 118 547 127 172 7 247-54 410-101 172-50 310-35 483-73V600H0Z" fill="#203d32" />
      </svg>
    </div>
  );
}

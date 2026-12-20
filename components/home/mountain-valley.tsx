import styles from "./personal-home.module.css";

export function MountainValley() {
  return (
    <div className={styles.valley} id="mountain-valley">
      <figure className={styles.valleyScene}>
        <figcaption className={styles.valleyNote}>
          <span>A little of where I come from.</span>
          <span>A little of how I see.</span>
        </figcaption>
        <svg className={styles.farRidge} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="valley-far" x2="0" y2="1">
              <stop stopColor="#aebbb0" />
              <stop offset=".5" stopColor="#dce0d2" />
            </linearGradient>
          </defs>
          <path d="M0 287 86 270 182 215 216 227 305 166 351 191 390 183 482 246 518 235 621 280 684 302 746 285 802 250 840 260 933 190 967 210 1055 158 1106 178 1180 221 1212 209 1312 267 1440 234V600H0Z" fill="url(#valley-far)" />
          <path d="m216 227 89-61-24 49 34-10 36-14 39-8 92 63m358 14 93-70-14 45 48-25 88-52-22 43 43-13 104 33" fill="none" stroke="#f5f4f0" strokeWidth="1.5" opacity=".7" />
        </svg>
        <svg className={styles.middleRidge} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="valley-middle" x2="0" y2="1">
              <stop stopColor="#7e9987" />
              <stop offset=".53" stopColor="#adc0ac" />
            </linearGradient>
          </defs>
          <path d="M0 228c112-12 170 12 228 50 76 50 133 15 223 68 102 60 183 40 270 32 69-7 95-46 191-57 113-13 183-89 273-98 92-9 151 29 255 19V600H0Z" fill="url(#valley-middle)" />
          <path d="M0 250c107-10 163 15 222 51 75 46 141 18 222 63 89 49 165 43 212 36m173-23c34-18 65-27 106-34 107-18 178-90 256-96 87-6 150 28 249 17" fill="none" stroke="#d2d9c9" strokeWidth="1.4" opacity=".75" />
        </svg>
        <svg className={styles.valleyFloor} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="valley-floor" x2="0" y2="1">
              <stop stopColor="#7c9b84" />
              <stop offset=".74" stopColor="#305747" />
              <stop offset="1" stopColor="#203d32" />
            </linearGradient>
            <linearGradient id="valley-river" x2="0" y2="1">
              <stop stopColor="#dce0cf" />
              <stop offset=".7" stopColor="#a8c0ae" />
              <stop offset="1" stopColor="#a8c0ae" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 430c191-18 277-10 431 21 112 23 199-55 299-67 87-11 158 45 248 42 189-6 252-66 462-54V600H0Z" fill="url(#valley-floor)" />
          <path d="M737 392c-20 6-53 14-57 25-5 12 67 14 76 26 16 22-176 42-184 69-8 27 97 36 134 88h-88c-9-34-106-58-94-86 15-33 201-56 197-70-3-11-57-15-53-27 4-11 39-20 69-25Z" fill="url(#valley-river)" />
        </svg>
        <svg className={styles.nearRidge} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="valley-near" x2="0" y2="1">
              <stop stopColor="#567865" />
              <stop offset="1" stopColor="#203d32" />
            </linearGradient>
          </defs>
          <path d="M0 287c117 5 158 60 246 83 107 28 109 78 204 114 76 29 114 73 172 116H0Zm1440-17c-112 2-165 65-268 86-109 22-116 81-211 109-66 19-102 80-139 135h618Z" fill="url(#valley-near)" />
          <path d="M0 315c114 4 149 62 240 82 103 23 110 72 204 109 54 21 88 54 129 94m867-303c-113 5-164 63-263 84-108 23-116 82-202 107-63 18-95 70-124 112M0 351c114 8 141 51 220 74 74 22 115 63 180 90m1040-179c-104 3-146 59-251 79-59 11-107 48-142 66" fill="none" stroke="#a3b8a3" strokeWidth="1.5" opacity=".42" />
        </svg>
      </figure>
    </div>
  );
}

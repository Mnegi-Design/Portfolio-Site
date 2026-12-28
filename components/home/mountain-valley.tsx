import Image from "next/image";
import styles from "./personal-home.module.css";

const terrainLayers = [styles.valleyBack, styles.valleyMiddle, styles.valleyFront];
// Trace the ridgelines in the source image's 1672 × 941 coordinate space.
const normalizeTerrain = "scale(0.000598086 0.001062699)";

export function MountainValley() {
  return (
    <div className={styles.valley} id="mountain-valley">
      <figure className={styles.valleyScene}>
        <figcaption className={styles.valleyNote}>
          <span>A little of where I come from.</span>
          <span>A little of how I see.</span>
        </figcaption>
        <div className={styles.valleyArtwork} aria-hidden="true">
          <svg width="0" height="0" focusable="false">
            <defs>
              <clipPath id="valley-distant-ridge" clipPathUnits="objectBoundingBox">
                <path transform={normalizeTerrain} d="
                  M0 458 C46 458 94 458 135 477 C159 470 182 455 213 447 C234 445 252 431 266 432
                  C287 434 306 458 323 460 C352 456 376 470 403 473 C426 468 448 452 465 439
                  C480 428 494 426 505 431 C519 427 541 408 552 409 C567 409 582 423 601 427
                  C628 410 663 392 699 361 C719 345 737 339 750 341 C760 337 775 325 787 325
                  C801 326 813 338 825 340 C860 334 876 306 903 307 C931 307 950 332 976 344
                  L1016 363 C1042 345 1068 364 1091 376 C1107 384 1128 388 1147 400
                  C1180 412 1218 445 1251 436 C1269 430 1284 434 1295 434 C1319 432 1337 411 1351 412
                  C1372 417 1392 434 1423 441 C1447 431 1465 414 1488 414 C1521 413 1543 445 1622 460
                  C1640 449 1657 437 1672 431 V941 H0 Z" />
              </clipPath>
              <clipPath id="valley-middle-ridge" clipPathUnits="objectBoundingBox">
                <path transform={normalizeTerrain} d="
                  M0 465 C84 509 162 515 243 538 C294 552 334 529 377 529 C436 527 464 559 510 572
                  C563 582 609 614 652 638 C678 644 725 620 770 593 C834 557 888 493 946 430
                  C980 393 1000 360 1036 359 C1074 358 1094 379 1113 387 C1169 389 1213 430 1261 473
                  C1309 517 1352 532 1391 529 C1454 524 1493 491 1575 488 C1613 466 1644 446 1672 433 V941 H0 Z" />
              </clipPath>
              <clipPath id="valley-near-ridge" clipPathUnits="objectBoundingBox">
                <path transform={normalizeTerrain} d="
                  M0 629 C65 649 134 684 216 706 C294 726 381 741 448 767 C517 791 586 828 654 860
                  C701 882 727 878 779 867 C854 852 929 834 1011 806 C1064 789 1129 768 1180 728
                  C1224 695 1268 671 1312 656 C1370 635 1419 638 1473 626 C1549 611 1610 589 1672 583 V941 H0 Z" />
              </clipPath>
            </defs>
          </svg>
          {terrainLayers.map((layer) => (
            <div className={`${styles.valleyTerrain} ${layer}`} key={layer}>
              <Image
                src="/images/home/woven-mountain-valley.webp"
                alt=""
                fill
                sizes="(max-width: 760px) 1500px, 100vw"
              />
            </div>
          ))}
        </div>
        <a className={styles.valleySkip} href="#selected-work">Skip to work <span aria-hidden="true">↓</span></a>
      </figure>
    </div>
  );
}

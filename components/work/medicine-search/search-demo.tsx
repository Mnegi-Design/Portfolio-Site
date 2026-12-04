import Image from "next/image";
import "@fontsource-variable/work-sans/wght.css";
import { DemoCall, DemoKeyboard, DemoPhone } from "../120-by-80/demo-screens";
import styles from "./search-demo.module.css";

const catalog = [
  { name: "DemoMed", strength: "50 mg", form: "Tablet", ingredient: "Demo compound A", seen: true },
  { name: "DemoMed", strength: "100 mg", form: "Tablet", ingredient: "Demo compound A", seen: false },
  { name: "DemoMed", strength: "10 mg/mL", form: "Drops", ingredient: "Demo compound A", seen: true },
  { name: "DemoMed Plus", strength: "25 mg", form: "Capsule", ingredient: "Demo compound B", seen: false },
  { name: "DemoMed Plus", strength: "75 mg", form: "Tablet", ingredient: "Demo compound B", seen: true },
  { name: "DemoMed Mini", strength: "5 mg/mL", form: "Drops", ingredient: "Demo compound A", seen: false },
  { name: "DemoMed Duo", strength: "125 mg", form: "Tablet", ingredient: "Demo compound C", seen: false },
  { name: "DemoMed Duo", strength: "250 mg", form: "Capsule", ingredient: "Demo compound C", seen: true },
] as const;

const forms = ["Tablet", "Drops", "Capsule"] as const;
const selectedForm = "Tablet";
const manufacturers = ["Example Labs", "Sample Therapeutics", "Demo Pharma", "Mock Medicine Co."];

const iconSize = { close: 32, history: 16, search: 24, unfold: 16 };
type IconName = keyof typeof iconSize;

function SearchIcon({ name }: { name: IconName }) {
  return (
    <Image
      src={`/work/medicine-search/${name}.svg`}
      alt=""
      width={iconSize[name]}
      height={iconSize[name]}
      className={styles.icon}
      unoptimized
    />
  );
}

function ResultRow({ medicine }: { medicine: (typeof catalog)[number] }) {
  return (
    <li className={styles.result}>
      <div>
        <b>{medicine.name} <span>{medicine.strength}</span></b>
        <small>{medicine.form} · {medicine.ingredient}</small>
      </div>
      {medicine.seen && <span className={styles.history}><SearchIcon name="history" /></span>}
    </li>
  );
}

function SearchField({ empty = false }: { empty?: boolean }) {
  return (
    <div className={`${styles.query} ${empty ? styles.emptyQuery : ""}`}>
      <span>{empty ? "Search medicine" : "DemoMed"}</span>
      <SearchIcon name={empty ? "search" : "close"} />
    </div>
  );
}

function FilterChips({ filtered = false }: { filtered?: boolean }) {
  return (
    <div className={styles.chips}>
      {forms.map((form) => {
        const selected = filtered && form === selectedForm;
        const count = catalog.filter((medicine) => medicine.form === form).length;
        return (
          <span key={form} className={selected ? styles.selected : undefined}>
            {form} ({count}){selected && <span>×</span>}
          </span>
        );
      })}
      <span>Manufacturer <SearchIcon name="unfold" /></span>
    </div>
  );
}

const states = {
  history: "Add medicine before typing, with previously prescribed demo medicines and a history icon beneath the search field.",
  typing: "An in-call search for DemoMed with the keyboard open, a few visible matches, and filters for dosage form and manufacturer.",
  filtered: "In-call results after selecting Tablet. The active filter shows four matches and a remove mark.",
  manufacturer: "A manufacturer picker over the search results, showing four fictional companies.",
};

type SearchState = keyof typeof states;

export function MedicineSearchScreen({ state }: { state: SearchState }) {
  const showingHistory = state === "history";
  const filtered = state === "filtered" || state === "manufacturer";
  const results = catalog.filter((medicine) => {
    if (showingHistory) return medicine.seen;
    if (filtered) return medicine.form === selectedForm;
    return true;
  });

  return (
    <DemoPhone label={states[state]}>
      <DemoCall compact />
      <div className={styles.panel}>
        {showingHistory && <div className={styles.panelTitle}>Add medicine <SearchIcon name="close" /></div>}
        <SearchField empty={showingHistory} />
        {showingHistory ? <p className={styles.listLabel}>Previously prescribed</p> : <FilterChips filtered={filtered} />}
        <ul className={styles.results}>
          {results.map((medicine) => <ResultRow key={medicine.strength} medicine={medicine} />)}
        </ul>
      </div>
      {state === "typing" && <DemoKeyboard />}
      {state === "manufacturer" && (
        <div className={styles.overlay}>
          <div className={styles.picker}>
            <div className={styles.panelTitle}>Manufacturer <SearchIcon name="close" /></div>
            <ul>
              {manufacturers.map((manufacturer) => <li key={manufacturer}>{manufacturer}</li>)}
            </ul>
          </div>
        </div>
      )}
    </DemoPhone>
  );
}

export function SearchCloseup() {
  return (
    <div className={styles.closeup} aria-hidden="true">
      <SearchField />
      <FilterChips filtered />
      <ul className={styles.results}>
        {catalog.filter((medicine) => medicine.form === selectedForm).map((medicine) => <ResultRow key={medicine.strength} medicine={medicine} />)}
      </ul>
    </div>
  );
}

export function ResultComparison({ redesigned }: { redesigned: boolean }) {
  const label = redesigned
    ? "Redesigned demo results. Each row groups the name, strength, form, and ingredient. A history icon marks previously prescribed matches."
    : "Recreated original search. Three similar demo results appear as single lines of text.";

  return (
    <div className={styles.comparison} role="img" aria-label={label}>
      <div aria-hidden="true">
        <SearchField />
        {redesigned ? (
          <ul className={styles.results}>
            {catalog.slice(0, 3).map((medicine) => <ResultRow key={medicine.strength} medicine={medicine} />)}
          </ul>
        ) : (
          <ul className={styles.legacyResults}>
            {catalog.slice(0, 3).map((medicine) => (
              <li key={medicine.strength}>{medicine.name} {medicine.strength} {medicine.form}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function SearchAnatomy() {
  return (
    <div className={styles.anatomy} aria-hidden="true">
      <FilterChips filtered />
      <ul className={styles.results}><ResultRow medicine={catalog[0]} /></ul>
    </div>
  );
}

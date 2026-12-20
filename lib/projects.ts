export type Project = {
  slug: string; title: string; client: string; year?: string; summary: string;
  role?: string; services: string[]; outcome: string;
  colors: { surface: string; accent: string }; featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "120-by-80",
    title: "120 by 80",
    client: "120 by 80",
    summary: "A consultation workspace that keeps the patient in view while doctors review records and write a prescription.",
    services: ["Mobile product design", "Consultation workflows", "Design system"],
    outcome: "The final designs bring the call, patient history, and prescription into one mobile workspace.",
    colors: { surface: "#073b35", accent: "#d8fd98" },
    featured: true,
  },
  {
    slug: "medicine-search",
    title: "Faster Medicine Search",
    client: "120 by 80",
    summary: "Helping doctors compare similar medicines and narrow the list while the consultation is still going.",
    services: ["Product design", "Search and filtering", "Telemedicine"],
    outcome: "Previously prescribed medicines, clearer results, and focused filters make the catalog easier to scan during a call.",
    colors: { surface: "#153c35", accent: "#d8fd98" },
  },
  {
    slug: "patient-relief",
    title: "Patient Relief",
    client: "Salubrious Technologies",
    year: "2026",
    summary: "An internal workspace that helps care teams find the right patient, follow up, and keep the next action clear.",
    role: "Product design and frontend contributions",
    services: ["Workflow design", "Healthcare operations", "React and TypeScript"],
    outcome: "Brings patient search, case history, follow-up reminders, and workload reporting into one workspace.",
    colors: { surface: "#253456", accent: "#e6bf68" },
  },
  { slug: "traction", title: "Traction", client: "Traction", year: "2025", summary: "Making a complex growth workflow feel clear, focused, and ready for action.", role: "Lead product designer", services: ["Product strategy", "Interaction design", "Design system"], outcome: "Replace this with your project’s meaningful outcome or a concise reflection on the work.", colors: { surface: "#dce8e1", accent: "#28735b" }, featured: true },
  { slug: "motion-library", title: "Motion library", client: "Internal product", year: "2024", summary: "A shared language for making product motion purposeful and consistent.", role: "Product designer", services: ["Motion principles", "Prototyping", "Documentation"], outcome: "Replace this with the adoption, product, or team impact that made this work matter.", colors: { surface: "#e9dfd7", accent: "#b94c29" }, featured: true },
  { slug: "signal", title: "Signal", client: "Signal", year: "2024", summary: "Helping teams find the signal in a product full of operational detail.", role: "Product designer", services: ["Research synthesis", "Product design", "Prototyping"], outcome: "Replace this with the clearest expression of impact from the case study.", colors: { surface: "#dfe3ee", accent: "#465b9a" } },
];

export const featuredProjects = projects.filter((project) => project.featured);
export function getProject(slug: string) { return projects.find((project) => project.slug === slug); }

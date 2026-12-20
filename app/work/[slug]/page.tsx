import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConsultationCaseStudy } from "@/components/work/120-by-80/case-study";
import { MedicineSearchCaseStudy } from "@/components/work/medicine-search/case-study";
import { PatientReliefCaseStudy } from "@/components/work/patient-relief/case-study";
import { getProject, projects } from "@/lib/projects";

export function generateStaticParams() { return projects.map((project) => ({ slug: project.slug })); }
export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProject(slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) notFound();
  if (project.slug === "120-by-80") return <ConsultationCaseStudy />;
  if (project.slug === "medicine-search") return <MedicineSearchCaseStudy />;
  if (project.slug === "patient-relief") return <PatientReliefCaseStudy project={project} />;
  const previewStyle = { "--project-surface": project.colors.surface, "--project-accent": project.colors.accent } as CSSProperties;
  return <main>
    <section className="page-shell py-16 md:py-28"><p className="eyebrow mb-7">{[project.client, project.year].filter(Boolean).join(" · ")}</p><h1 className="max-w-5xl text-balance text-[clamp(3.5rem,10vw,9rem)] font-medium leading-[0.88] tracking-[-0.075em]">{project.title}</h1><p className="mt-10 max-w-2xl text-pretty text-xl leading-8 text-ink-muted md:text-3xl md:leading-10">{project.summary}</p></section>
    <section className="page-shell"><div className="project-preview aspect-[16/9]" style={previewStyle}><span className="relative z-10 text-[clamp(3.5rem,12vw,10rem)] font-medium tracking-[-0.075em]">{project.title}</span></div></section>
    <section className="page-shell grid gap-12 py-20 md:grid-cols-12 md:py-32"><p className="eyebrow md:col-span-3">Project overview</p><div className="grid gap-10 md:col-span-8 md:col-start-5 md:grid-cols-2"><div><p className="eyebrow mb-3">Role</p><p className="text-xl tracking-[-0.03em]">{project.role}</p></div><div><p className="eyebrow mb-3">Focus</p><ul className="space-y-1 text-xl tracking-[-0.03em]">{project.services.map((service) => <li key={service}>{service}</li>)}</ul></div></div></section>
    <section className="border-t border-line"><div className="page-shell grid gap-10 py-20 md:grid-cols-12 md:py-32"><p className="eyebrow md:col-span-3">Outcome</p><p className="text-pretty text-3xl font-medium leading-[1.06] tracking-[-0.045em] md:col-span-8 md:col-start-5 md:text-5xl">{project.outcome}</p></div></section>
  </main>;
}

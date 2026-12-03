import type { Metadata } from "next";
import { ProjectCard } from "@/components/work/project-card";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Work" };
export default function WorkPage() {
  return <main className="page-shell py-16 md:py-28"><p className="eyebrow mb-5">Selected work</p><h1 className="max-w-4xl text-balance text-5xl font-medium leading-[0.94] tracking-[-0.065em] md:text-8xl">Product work with clarity and care.</h1><div className="mt-20 grid gap-x-5 gap-y-12 md:grid-cols-2 md:gap-y-20">{projects.map((project) => <ProjectCard key={project.slug} project={project} />)}</div></main>;
}

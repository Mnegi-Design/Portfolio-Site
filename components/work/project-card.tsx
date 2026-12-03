import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/projects";
import { StudyCover } from "./120-by-80/study-cover";

export function ProjectCard({ project }: { project: Project }) {
  return <Link className="project-card group block" href={`/work/${project.slug}`}>
    {project.slug === "120-by-80" ? <StudyCover /> : (
      <div className="project-preview" style={{ "--project-surface": project.colors.surface, "--project-accent": project.colors.accent } as CSSProperties}>
        <span aria-hidden="true" className="relative z-10 max-w-[64%] text-center text-[clamp(2rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.07em] text-ink/80">{project.title}</span>
      </div>
    )}
    <div className="mt-4 flex items-start justify-between gap-4">
      <div><h3 className="text-lg font-medium tracking-[-0.03em]">{project.title}</h3><p className="mt-1 text-sm text-ink-muted">{project.summary}</p></div>
      <span aria-hidden="true" className="mt-0.5 text-ink-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
    </div>
  </Link>;
}

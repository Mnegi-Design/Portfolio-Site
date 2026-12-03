import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { experience, site } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

const mountainPhotos = [
  { src: "/images/about/manohar-mountain-village.jpg", alt: "Manohar smiling in the sunshine with terraced fields and a mountain village behind him." },
  { src: "/images/about/manohar-mountain-view.jpg", alt: "Manohar sitting on a rocky viewpoint beneath a wide blue sky and mountain panorama." },
  { src: "/images/about/manohar-hiking.jpg", alt: "Manohar wearing a hiking backpack and giving two thumbs up on a mountain trail." },
];

export default function AboutPage() {
  return (
    <main className="page-shell py-16 md:py-28">
      <p className="eyebrow mb-5">About · {site.location}</p>
      <h1 className="max-w-5xl text-balance text-5xl font-medium leading-[0.94] tracking-[-0.065em] md:text-8xl">
        Thoughtful experiences, shaped by research and empathy.
      </h1>
      <section className="mt-16 grid items-center gap-10 md:mt-20 md:grid-cols-12 md:gap-y-14">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-surface-raised md:col-span-4">
          <Image
            src="/images/about/manohar-portrait.jpg"
            alt="Manohar Negi in a red sweater, looking toward the sun against a clear blue sky."
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1536px) 31vw, 470px"
            className="object-cover"
          />
        </div>
        <div className="max-w-2xl space-y-7 text-xl leading-8 text-ink-muted md:col-span-7 md:col-start-6 md:text-2xl md:leading-9">
          <h2 className="eyebrow">A little about me</h2>
          <p>{site.bio}</p>
          <p>{site.approach}</p>
          <Link className="text-link !text-ink" href="/contact">Start a conversation</Link>
        </div>
      </section>
      <section className="mt-20 grid gap-10 border-t border-line pt-10 md:grid-cols-12 md:pt-14">
        <h2 className="eyebrow md:col-span-3">Experience</h2>
        <ul className="divide-y divide-line md:col-span-8 md:col-start-5">
          {experience.map((item) => (
            <li className="py-6 first:pt-0" key={item.company}>
              <h3 className="text-xl font-medium tracking-tight md:text-2xl">{item.company}</h3>
              <p className="mt-2 text-base text-ink-muted">{item.role}</p>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-12 flex flex-wrap gap-7 md:ml-[33.333%]">
        <a className="text-link" href={site.linkedin}>LinkedIn</a>
        <a className="text-link" href={site.behance}>Behance</a>
      </div>
      <section className="mt-20 border-t border-line pt-10 md:mt-28 md:pt-14" aria-labelledby="beyond-work-heading">
        <p className="eyebrow mb-4">Beyond the screen</p>
        <h2 id="beyond-work-heading" className="max-w-2xl text-balance text-3xl font-medium leading-tight tracking-[-0.045em] md:text-5xl">A few moments in the mountains.</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {mountainPhotos.map((photo) => (
            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-surface-raised" key={photo.src}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 639px) 100vw, (max-width: 1536px) 31vw, 470px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

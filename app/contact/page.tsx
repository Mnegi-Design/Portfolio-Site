import type { Metadata } from "next";
import { contact, site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="page-shell grid min-h-[calc(100svh-4.75rem)] items-center py-16 md:py-28">
      <div>
        <p className="eyebrow mb-5">Contact · {site.location}</p>
        <h1 className="max-w-5xl text-balance text-5xl font-medium leading-[0.94] tracking-[-0.065em] md:text-8xl">Have a product challenge worth untangling?</h1>
        <a className="text-link mt-14 max-w-full break-words text-2xl md:text-4xl" href={contact.href}>{contact.label}</a>
        <p className="mt-8 max-w-xl text-lg leading-7 text-ink-muted">You can also explore my design work on <a className="text-link !text-ink" href={site.behance}>Behance</a>.</p>
      </div>
    </main>
  );
}

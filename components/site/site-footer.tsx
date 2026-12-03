import { contact, site } from "@/lib/site";

export function SiteFooter() {
  return <footer className="page-shell flex flex-col gap-4 border-t border-line py-7 text-sm text-ink-muted md:flex-row md:items-center md:justify-between">
    <p>© {new Date().getFullYear()} {site.name}</p>
    <div className="flex flex-wrap gap-5">
      <a className="w-fit transition-colors hover:text-ink" href={contact.href}>{contact.label}</a>
      <a className="w-fit transition-colors hover:text-ink" href={site.behance}>Behance</a>
    </div>
  </footer>;
}

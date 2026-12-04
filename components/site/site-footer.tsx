import { site } from "@/lib/site";

export function SiteFooter() {
  return <footer className="page-shell flex flex-col gap-4 border-t border-line py-7 text-sm text-ink-muted md:flex-row md:items-center md:justify-between">
    <p>© {new Date().getFullYear()} {site.brand} · {site.name}</p>
    <p>From the hills, with care.</p>
  </footer>;
}

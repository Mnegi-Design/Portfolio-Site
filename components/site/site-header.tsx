import Link from "next/link";
import { site } from "@/lib/site";

const navigation = [{ href: "/#selected-work", label: "Work" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }];

export function SiteHeader() {
  return <header className="page-shell flex h-[4.75rem] items-center justify-between">
    <Link className="text-sm font-semibold tracking-[-0.03em]" href="/">{site.name}</Link>
    <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm md:gap-8">
      {navigation.map((item) => <Link className="text-ink-muted transition-colors hover:text-ink" href={item.href} key={item.href}>{item.label}</Link>)}
    </nav>
  </header>;
}

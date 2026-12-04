import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/site";

const navigation = [{ href: "/#selected-work", label: "Work" }, { href: "/#my-story", label: "My story" }];

export function SiteHeader() {
  return <header className="page-shell flex h-[4.75rem] items-center justify-between">
    <Link className="brand-link" href="/" aria-label={`${site.brand} — ${site.name}, home`}>
      <Image className="brand-logo" src="/brand/m-design-b2.png" alt="M.Design" width={2172} height={724} sizes="(max-width: 480px) 128px, 152px" preload />
    </Link>
    <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm md:gap-8">
      {navigation.map((item) => <Link className="text-ink-muted transition-colors hover:text-ink" href={item.href} key={item.href}>{item.label}</Link>)}
    </nav>
  </header>;
}

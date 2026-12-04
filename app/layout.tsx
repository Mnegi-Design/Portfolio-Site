import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { site } from "@/lib/site";
import "./globals.css";
import "@fontsource-variable/work-sans/wght.css";

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  title: { default: `${site.brand} — ${site.name}`, template: `%s — ${site.brand}` },
  description: site.description,
  openGraph: { title: `${site.brand} — ${site.name}`, description: site.description, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" data-scroll-behavior="smooth"><body><SiteHeader /><div className="flex min-h-svh flex-col"><div className="flex-1">{children}</div><SiteFooter /></div></body></html>;
}

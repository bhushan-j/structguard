import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { CONTACT, PRIMARY_NAV } from "@/content/nav";

export default function SiteFooter() {
  return (
    <footer className="sg-chrome-footer relative z-10">
      <div className="sg-subtle-seam mx-auto max-w-6xl" aria-hidden />
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <Link href="/" className="inline-flex items-center" aria-label="StructGuard home">
            <BrandLogo className="h-5 w-auto" />
          </Link>
          <p className="text-xs text-muted">Structguard Construction Services LLP</p>
        </div>
        <nav className="flex flex-wrap gap-5" aria-label="Footer">
          {PRIMARY_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
        <a href={`mailto:${CONTACT.email}`} className="sg-link">
          {CONTACT.email}
        </a>
      </div>
    </footer>
  );
}

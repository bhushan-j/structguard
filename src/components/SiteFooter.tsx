import Link from "next/link";
import { PRIMARY_NAV } from "@/content/nav";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Structguard Construction Services LLP</p>
        <nav className="flex flex-wrap gap-4">
          {PRIMARY_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
        <a href="mailto:info@structguards.com" className="text-cyan">
          info@structguards.com
        </a>
      </div>
    </footer>
  );
}

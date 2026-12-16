"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AUDIENCES, PRIMARY_NAV, SERVICES } from "@/content/nav";
import ThemeToggle from "@/components/ThemeToggle";

function navClass(active: boolean) {
  return active ? "font-medium text-cyan" : "text-muted hover:text-ink";
}

function linksFor(href: string) {
  if (href === "/services") {
    return SERVICES.map((service) => ({ href: service.href, label: service.title }));
  }
  if (href === "/who-we-serve") {
    return AUDIENCES.map((audience) => ({
      href: `/who-we-serve/${audience.slug}`,
      label: audience.title,
    }));
  }
  return null;
}

function NavDropdown({
  href,
  label,
  active,
  items,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  items: readonly { href: string; label: string }[];
  onNavigate?: () => void;
}) {
  if (onNavigate) {
    return (
      <li>
        <Link href={href} className="text-ink" onClick={onNavigate}>
          {label}
        </Link>
        <ul className="mt-2 ml-3 flex flex-col gap-2 text-muted">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={onNavigate}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    );
  }

  return (
    <div className="group relative">
      <Link href={href} className={navClass(active)}>
        {label}
      </Link>
      <div className="invisible absolute top-full left-0 z-50 min-w-52 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <ul className="rounded-xl border border-line bg-card py-2 shadow-lg">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block px-4 py-2 text-muted hover:bg-bg hover:text-ink">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function active(href: string) {
    if (href === "/services") return pathname.startsWith("/services");
    if (href === "/who-we-serve") return pathname.startsWith("/who-we-serve");
    return pathname === href;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-ink">
          Structguard
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-md border border-line px-2.5 py-1 text-sm text-ink sm:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <nav className="hidden border-t border-line sm:block" aria-label="Primary">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-2.5 text-sm">
          {PRIMARY_NAV.map((item) => {
            const items = linksFor(item.href);
            if (!items) {
              return (
                <Link key={item.href} href={item.href} className={navClass(active(item.href))}>
                  {item.label}
                </Link>
              );
            }
            return (
              <NavDropdown
                key={item.href}
                href={item.href}
                label={item.label}
                active={active(item.href)}
                items={items}
              />
            );
          })}
        </div>
      </nav>
      {open ? (
        <nav id="mobile-nav" className="border-t border-line bg-card px-6 py-3 sm:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-3 text-sm">
            {PRIMARY_NAV.map((item) => {
              const items = linksFor(item.href);
              if (!items) {
                return (
                  <li key={item.href}>
                    <Link href={item.href} className="text-ink" onClick={() => setOpen(false)}>
                      {item.label}
                    </Link>
                  </li>
                );
              }
              return (
                <NavDropdown
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={active(item.href)}
                  items={items}
                  onNavigate={() => setOpen(false)}
                />
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

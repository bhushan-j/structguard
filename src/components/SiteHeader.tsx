"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { AUDIENCES, PRIMARY_NAV, SERVICES } from "@/content/nav";

function navClass(active: boolean) {
  return active
    ? "font-medium text-ink transition-colors hover:text-accent"
    : "text-muted transition-colors hover:text-accent";
}

function linksFor(href: string) {
  if (href === "/#services") {
    return SERVICES.map((service) => ({ href: service.href, label: service.title }));
  }
  if (href === "/who-we-serve") {
    return AUDIENCES.map((audience) => ({
      href: `/who-we-serve#${audience.slug}`,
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
  pathname,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  items: readonly { href: string; label: string }[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (onNavigate) {
    return (
      <li>
        <Link href={href} className="font-medium text-ink" onClick={onNavigate}>
          {label}
        </Link>
        <ul className="mt-2 ml-3 flex flex-col gap-2 text-muted">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="transition-colors hover:text-accent"
                onClick={onNavigate}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    );
  }

  function closeOnClick(event: React.MouseEvent<HTMLAnchorElement>) {
    setMenuOpen(false);
    event.currentTarget.blur();
  }

  return (
    <div
      className="sg-nav-item relative"
      data-nav-open={menuOpen ? "true" : undefined}
      onMouseEnter={() => setMenuOpen(true)}
      onMouseLeave={() => setMenuOpen(false)}
      onFocus={() => setMenuOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setMenuOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setMenuOpen(false);
        }
      }}
    >
      <Link href={href} className={navClass(active)} onClick={closeOnClick}>
        {label}
      </Link>
      <div
        className={`sg-nav-drop absolute top-full left-0 z-[90] min-w-52 pt-2 transition ${
          menuOpen ? "is-open visible pointer-events-auto opacity-100" : "invisible pointer-events-none opacity-0"
        }`}
      >
        <ul className="py-2">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="block px-4 py-2 text-muted transition-colors hover:bg-hover-fill hover:text-accent"
                onClick={closeOnClick}
              >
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

  const currentPath = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  function active(href: string) {
    if (href === "/#services") return currentPath.startsWith("/services");
    if (href === "/who-we-serve") return currentPath.startsWith("/who-we-serve");
    return currentPath === href;
  }

  const desktopNav = PRIMARY_NAV.filter((item) => item.href !== "/contact");

  return (
    <header className="sg-chrome-header sticky top-0">
      <div className="sg-shell flex items-center justify-between gap-[var(--phi-space-3)] py-[var(--phi-space-2)]">
        <div className="flex min-w-0 items-center gap-[var(--phi-space-3)]">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label="StructGuard home">
            <BrandLogo className="h-6 w-auto sm:h-7" />
          </Link>
          <nav className="sg-nav-pill hidden sm:flex" aria-label="Primary">
            {desktopNav.map((item) => {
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
                  pathname={pathname}
                />
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-[var(--phi-space-2)]">
          <ThemeToggle />
          <button
            type="button"
            className="sg-glass rounded-full px-[var(--phi-space-3)] py-[var(--phi-space-1)] text-[length:var(--phi-text-sm)] font-medium text-ink transition-colors hover:text-accent sm:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" className="sg-shell py-[var(--phi-space-3)] sm:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-[var(--phi-space-3)] text-[length:var(--phi-text-sm)]">
            {PRIMARY_NAV.map((item) => {
              const items = linksFor(item.href);
              if (!items) {
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={active(item.href) ? "font-medium text-accent" : "text-ink"}
                      onClick={() => setOpen(false)}
                    >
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
                  pathname={pathname}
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

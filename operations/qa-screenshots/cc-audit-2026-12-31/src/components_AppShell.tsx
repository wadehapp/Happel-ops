"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { CrmStageLinks } from "@/components/CrmStageNav";
import { LiveRefreshProvider } from "@/components/LiveRefresh";
import { SidebarPulse, type SidebarPulseData } from "@/components/SidebarPulse";

const NAV = [
  { href: "/", label: "Portfolio" },
  { href: "/crm", label: "CRM" },
  { href: "/ventures", label: "Ventures" },
  { href: "/finances", label: "Finances" },
] as const;

function navCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({
  children,
  viewerName,
  viewerEmail,
  viewerInitials,
  pulse,
}: {
  children: ReactNode;
  viewerName: string;
  viewerEmail: string;
  viewerInitials: string;
  pulse: SidebarPulseData;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [crmOpen, setCrmOpen] = useState(pathname.startsWith("/crm"));
  const onCrm = pathname.startsWith("/crm");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <LiveRefreshProvider>
      <div className="app-frame">
        <aside className="app-sidebar">
          <Link href="/" className="brand-lockup" aria-label="ARTEX Data Command Center">
            <img className="lockup-dark" src="/brand/lockup-dark-clear.svg?v=prism2" alt="ARTEX Data" width={168} height={32} />
            <img className="lockup-light" src="/brand/lockup-light-clear.svg?v=prism2" alt="" width={168} height={32} />
          </Link>
          <nav className="sidebar-nav" aria-label="Primary">
            {NAV.map((item) =>
              item.href === "/crm" ? (
                <div key={item.href} className="crm-nav-block">
                  <button
                    type="button"
                    className="crm-nav-toggle"
                    aria-expanded={crmOpen}
                    aria-current={navCurrent(pathname, item.href) ? "page" : undefined}
                    onClick={() => setCrmOpen((open) => !open)}
                  >
                    {item.label}
                  </button>
                  {crmOpen ? (
                    <Suspense fallback={null}>
                      <CrmStageLinks />
                    </Suspense>
                  ) : null}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={navCurrent(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <SidebarPulse pulse={pulse} />
          <div className="sidebar-tools">
            <AccountMenu name={viewerName} email={viewerEmail} initials={viewerInitials} />
          </div>
        </aside>
        <header className={`app-header${scrolled ? " is-scrolled glass" : ""}`}>
          <div className="app-header-row">
            <Link href="/" className="brand-lockup" aria-label="ARTEX Data Command Center">
              <img className="lockup-dark" src="/brand/lockup-dark-clear.svg?v=prism2" alt="ARTEX Data" width={168} height={32} />
              <img className="lockup-light" src="/brand/lockup-light-clear.svg?v=prism2" alt="" width={168} height={32} />
              <img className="lockup-emblem lockup-emblem-dark" src="/brand/emblem-clear-dark.svg?v=prism2" alt="" width={28} height={28} />
              <img className="lockup-emblem lockup-emblem-light" src="/brand/emblem-clear-light.svg?v=prism2" alt="" width={28} height={28} />
            </Link>
            <nav className="desktop-nav" aria-label="Primary">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={navCurrent(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="header-tools">
              <AccountMenu name={viewerName} email={viewerEmail} initials={viewerInitials} />
            </div>
          </div>
          <nav className="mobile-nav" aria-label="Primary mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={navCurrent(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {onCrm ? (
            <Suspense fallback={null}>
              <div className="crm-mobile-stages">
                <CrmStageLinks />
              </div>
            </Suspense>
          ) : null}
        </header>
        <div className="app-main">
          <div className="mobile-sidebar-fill">
            <SidebarPulse pulse={pulse} />
          </div>
          {children}
          <footer className="app-footer">Private Owner Console · ARTEX Data</footer>
        </div>
      </div>
    </LiveRefreshProvider>
  );
}

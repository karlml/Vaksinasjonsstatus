"use client";

import { useRef, useState, useEffect, type PropsWithChildren } from "react";
import { Settings2, ChevronDown, Globe } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { VitusTheme } from "@/lib/types";

export function AppShell({ theme, children }: PropsWithChildren<{ theme: VitusTheme }>) {
  const t = useTranslations("nav");
  const tSwitcher = useTranslations("locale_switcher");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { href: "/vaccines" as const, label: t("vaccines") },
    { href: "/vaccines/travel" as const, label: t("travel_vaccines") },
    { href: "/vaccines/other" as const, label: t("other_vaccines") },
  ];

  const adminNavItems = [
    { href: "/admin/doctor-review" as const, label: t("doctor_review") },
    { href: "/admin/vaccine-data" as const, label: t("vaccine_data") },
    { href: "/admin/engine" as const, label: t("engine") },
    { href: "/admin/white-label" as const, label: t("white_label") },
    { href: "/sysvak" as const, label: t("sysvak") },
  ];

  const isAdminActive = adminNavItems.some((item) => item.href === pathname);

  const [adminOpen, setAdminOpen] = useState(false);
  const adminRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) setAdminOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const switchLocale = (next: string) => {
    router.replace(pathname, { locale: next });
  };

  return (
    <div className="app-shell">
      <header className="app-header vitus-header">
        <div className="app-header__inner">
          <Link href="/" className="app-brand">
            <img src={theme.assets.logoSvg} alt={theme.name} />
          </Link>
          <nav className="app-nav" aria-label={t("main")}>
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} data-active={pathname === item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div ref={adminRef} className="admin-dropdown">
            <button
              className="admin-dropdown__trigger"
              data-active={isAdminActive}
              onClick={() => setAdminOpen((o) => !o)}
              aria-expanded={adminOpen}
            >
              <Settings2 size={15} />
              {t("admin")}
              <ChevronDown
                size={13}
                className={`admin-dropdown__chevron${adminOpen ? " admin-dropdown__chevron--open" : ""}`}
              />
            </button>
            {adminOpen && (
              <div className="admin-dropdown__menu">
                {adminNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={pathname === item.href}
                    onClick={() => setAdminOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <button
            className="vitus-button vitus-button--default"
            style={{ padding: "4px 10px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}
            onClick={() => switchLocale(locale === "no" ? "en" : "no")}
            title={tSwitcher("label")}
          >
            <Globe size={14} />
            {locale === "no" ? "EN" : "NO"}
          </button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}

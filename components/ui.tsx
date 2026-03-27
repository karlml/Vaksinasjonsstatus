import type { PropsWithChildren, ReactNode } from "react";
import clsx from "clsx";

export function GlassCard({
  title,
  subtitle,
  actions,
  children,
  className,
}: PropsWithChildren<{
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}>) {
  return (
    <section className={clsx("glass-card panel", className)}>
      {(title || subtitle || actions) && (
        <div className="section-head">
          <div>
            {title ? <h2>{title}</h2> : null}
            {subtitle ? <div className="section-meta">{subtitle}</div> : null}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-card">
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">{value}</div>
    </div>
  );
}

export function StatusBadge({
  tone,
  children,
}: PropsWithChildren<{ tone: "ok" | "warn" | "alert" }>) {
  return <span className={clsx("status-badge", `status-badge--${tone}`)}>{children}</span>;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Download, PaintBucket } from "lucide-react";
import { GlassCard, StatusBadge } from "@/components/ui";
import { buildThemeCssFile, themeToCssVars } from "@/lib/themeEngine";
import type { VitusTheme } from "@/lib/types";

export default function WhiteLabelPage() {
  const t = useTranslations("white_label");
  const [themes, setThemes] = useState<VitusTheme[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/theme")
      .then((response) => response.json())
      .then((json) => {
        setThemes(json);
        setSelectedId(json.find((theme: VitusTheme) => theme.isActive)?.id ?? json[0]?.id);
      });
  }, []);

  const selected = useMemo(
    () => themes.find((theme) => theme.id === selectedId) ?? themes[0],
    [themes, selectedId]
  );

  const updateTheme = (updater: (theme: VitusTheme) => VitusTheme) => {
    setThemes((current) => current.map((theme) => (theme.id === selectedId ? updater(theme) : theme)));
  };

  if (!selected) {
    return <div className="empty-state">{t("loading")}</div>;
  }

  const previewTheme = { ...selected, id: "preview-theme" };

  return (
    <div className="card-stack">
      <GlassCard
        title={t("title")}
        subtitle={t("subtitle")}
        actions={saved ? <StatusBadge tone="ok">{t("saved")}</StatusBadge> : null}
      >
        <div className="field-grid">
          <div className="field">
            <label>{t("active_theme")}</label>
            <select className="vitus-input" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
              {themes.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t("design_guideline")}</label>
            <input
              className="vitus-input"
              value={selected.guidelines ?? ""}
              onChange={(event) => updateTheme((theme) => ({ ...theme, guidelines: event.target.value }))}
            />
          </div>
        </div>
      </GlassCard>

      <div className="split-preview">
        <GlassCard title={t("design_tokens")}>
          <div className="field-grid">
            <div className="field">
              <label>{t("primary_color")}</label>
              <input
                className="vitus-input"
                type="color"
                value={selected.colors.brand.primary}
                onChange={(event) =>
                  updateTheme((theme) => ({
                    ...theme,
                    colors: {
                      ...theme.colors,
                      brand: { ...theme.colors.brand, primary: event.target.value },
                    },
                  }))
                }
              />
            </div>
            <div className="field">
              <label>{t("accent_lime")}</label>
              <input
                className="vitus-input"
                type="color"
                value={selected.colors.brand.lime}
                onChange={(event) =>
                  updateTheme((theme) => ({
                    ...theme,
                    colors: {
                      ...theme.colors,
                      brand: { ...theme.colors.brand, lime: event.target.value },
                    },
                  }))
                }
              />
            </div>
            <div className="field">
              <label>{t("heading_font")}</label>
              <input
                className="vitus-input"
                value={selected.typography.fontFamily.heading}
                onChange={(event) =>
                  updateTheme((theme) => ({
                    ...theme,
                    typography: {
                      ...theme.typography,
                      fontFamily: { ...theme.typography.fontFamily, heading: event.target.value },
                    },
                  }))
                }
              />
            </div>
            <div className="field">
              <label>{t("logo_svg_path")}</label>
              <input
                className="vitus-input"
                value={selected.assets.logoSvg}
                onChange={(event) =>
                  updateTheme((theme) => ({
                    ...theme,
                    assets: { ...theme.assets, logoSvg: event.target.value },
                  }))
                }
              />
            </div>
          </div>

          <div className="pill-row" style={{ marginTop: 24 }}>
            <button
              className="vitus-button vitus-button--primary"
              onClick={async () => {
                const nextThemes = themes.map((theme) => ({ ...theme, isActive: theme.id === selected.id }));
                setThemes(nextThemes);
                await fetch("/api/theme", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ ...selected, isActive: true }),
                });
                setSaved(true);
              }}
            >
              <PaintBucket size={16} /> {t("save_activate")}
            </button>
            <button
              className="vitus-button vitus-button--secondary"
              onClick={() => {
                const blob = new Blob([buildThemeCssFile(selected)], { type: "text/css" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `${selected.id}.css`;
                link.click();
                URL.revokeObjectURL(url);
              }}
            >
              <Download size={16} /> {t("export_css")}
            </button>
          </div>
        </GlassCard>

        <GlassCard title={t("live_preview_title")} subtitle={t("live_preview_subtitle")}>
          <style>{themeToCssVars(previewTheme)}</style>
          <div className="theme-preview-theme">
            <div className="vitus-card" style={{ display: "grid", gap: 16 }}>
              <img src={selected.assets.logoSvg} alt={selected.name} style={{ width: 144, height: "auto" }} />
              <h3 style={{ margin: 0 }}>White-label preview</h3>
              <p style={{ margin: 0, color: "var(--vitus-color-text-secondary)" }}>{t("preview_description")}</p>
              <div className="pill-row">
                <button className="vitus-button vitus-button--primary">{t("primary_button")}</button>
                <button className="vitus-button vitus-button--secondary">{t("secondary_button")}</button>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

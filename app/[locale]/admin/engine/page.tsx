"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { GlassCard, StatusBadge } from "@/components/ui";
import type { EngineConfig, VaccineMapperEntry } from "@/lib/types";

export default function EnginePage() {
  const t = useTranslations("engine");
  const [config, setConfig] = useState<EngineConfig | null>(null);
  const [mapper, setMapper] = useState<VaccineMapperEntry[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/engine")
      .then((response) => response.json())
      .then((json) => {
        setConfig(json.config);
        setMapper(json.mapper);
      });
  }, []);

  if (!config) {
    return <div className="empty-state">{t("loading")}</div>;
  }

  return (
    <div className="card-stack">
      <GlassCard
        title={t("title")}
        subtitle={t("subtitle")}
        actions={saved ? <StatusBadge tone="ok">{t("saved")}</StatusBadge> : null}
      >
        <div className="pill-row">
          <button
            className="choice-card"
            data-selected={config.offers_yellow_fever}
            onClick={() =>
              setConfig((current) =>
                current ? { ...current, offers_yellow_fever: !current.offers_yellow_fever } : current
              )
            }
          >
            {t("offers_yellow_fever", { value: config.offers_yellow_fever ? t("yes") : t("no") })}
          </button>
        </div>
      </GlassCard>

      <div className="admin-grid">
        <GlassCard title={t("thresholds_title")}>
          <div className="field-grid">
            {Object.entries(config.duration_thresholds).map(([key, value]) => (
              <div key={key} className="field">
                <label>{key}</label>
                <input
                  className="vitus-input"
                  type="number"
                  value={value}
                  onChange={(event) =>
                    setConfig((current) =>
                      current
                        ? {
                            ...current,
                            duration_thresholds: {
                              ...current.duration_thresholds,
                              [key]: Number(event.target.value),
                            },
                          }
                        : current
                    )
                  }
                />
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard title={t("activity_mapping_title")} subtitle={t("activity_mapping_subtitle")}>
          <div className="list-stack">
            {Object.entries(config.activities).map(([key, values]) => (
              <div key={key} className="field">
                <label>{key}</label>
                <input
                  className="vitus-input"
                  value={values.join(", ")}
                  onChange={(event) =>
                    setConfig((current) =>
                      current
                        ? {
                            ...current,
                            activities: {
                              ...current.activities,
                              [key]: event.target.value
                                .split(",")
                                .map((entry) => entry.trim())
                                .filter(Boolean),
                            },
                          }
                        : current
                    )
                  }
                />
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard title={t("sysvak_mapping_title")}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("fhi_vaccine")}</th>
                <th>{t("sysvak_codes")}</th>
                <th>{t("duration")}</th>
              </tr>
            </thead>
            <tbody>
              {mapper.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.display_name}</td>
                  <td>{entry.sysvak_codes.join(", ")}</td>
                  <td>
                    {entry.duration_years} {t("years")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pill-row" style={{ marginTop: 24 }}>
          <button
            className="vitus-button vitus-button--primary"
            onClick={async () => {
              await fetch("/api/engine", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ config, mapper }),
              });
              setSaved(true);
            }}
          >
            {t("save_rules")}
          </button>
        </div>
      </GlassCard>
    </div>
  );
}

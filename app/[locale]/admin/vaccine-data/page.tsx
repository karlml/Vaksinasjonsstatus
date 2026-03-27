"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { GlassCard, StatusBadge } from "@/components/ui";
import type { VaccineCountry } from "@/lib/types";

export default function VaccineDataPage() {
  const t = useTranslations("vaccine_data");
  const [countries, setCountries] = useState<Record<string, VaccineCountry>>({});
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [draft, setDraft] = useState<VaccineCountry | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/countries")
      .then((response) => response.json())
      .then((json) => setCountries(json));
  }, []);

  const suggestions = useMemo(
    () =>
      query.length > 0
        ? Object.keys(countries)
            .filter((c) => c.toLowerCase().includes(query.toLowerCase()))
            .sort()
            .slice(0, 8)
        : [],
    [countries, query]
  );

  const selectCountry = (name: string) => {
    setSelectedCountry(name);
    setDraft(countries[name]);
    setQuery(name);
    setShowSuggestions(false);
    setSaved(false);
  };

  const updateList = (key: keyof VaccineCountry, value: string) => {
    setDraft((current) => {
      if (!current) return current;
      return { ...current, [key]: value.split("\n").filter(Boolean) };
    });
  };

  return (
    <div className="card-stack">
      <GlassCard className="glass-card--overflow">
        <div className="vaksine-search-row">
          <div className="vaksine-search-wrap">
            <input
              className="vitus-input vitus-search"
              placeholder={t("search_placeholder")}
              value={query}
              autoComplete="off"
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="vaksine-suggestions">
                {suggestions.map((name) => (
                  <button key={name} className="vaksine-suggestion" onMouseDown={() => selectCountry(name)}>
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectedCountry && <span className="eyebrow">{selectedCountry}</span>}
        </div>
      </GlassCard>

      {draft ? (
        <GlassCard
          title={selectedCountry}
          subtitle="CRUD for recommended_all, recommended_many, individual_risk, malaria and special requirements."
          actions={saved ? <StatusBadge tone="ok">{t("saved")}</StatusBadge> : null}
        >
          <div className="vaksine-fields-grid">
            <div className="field">
              <label>{t("recommended_all")}</label>
              <textarea
                className="vitus-input"
                value={draft.anbefalt_alle.join("\n")}
                onChange={(e) => updateList("anbefalt_alle", e.target.value)}
              />
            </div>
            <div className="field">
              <label>{t("recommended_many")}</label>
              <textarea
                className="vitus-input"
                value={draft.anbefalt_mange.join("\n")}
                onChange={(e) => updateList("anbefalt_mange", e.target.value)}
              />
            </div>
            <div className="field">
              <label>{t("individual_risk")}</label>
              <textarea
                className="vitus-input"
                value={draft.individuell_risiko.join("\n")}
                onChange={(e) => updateList("individuell_risiko", e.target.value)}
              />
            </div>
            <div className="field">
              <label>{t("malaria")}</label>
              <textarea
                className="vitus-input"
                value={draft.malaria ?? ""}
                onChange={(e) => setDraft((c) => (c ? { ...c, malaria: e.target.value } : c))}
              />
            </div>
            <div className="field">
              <label>{t("special_requirements")}</label>
              <textarea
                className="vitus-input"
                value={draft.spesielle_krav.join("\n")}
                onChange={(e) => updateList("spesielle_krav", e.target.value)}
              />
            </div>
          </div>
          <div className="pill-row" style={{ marginTop: 24 }}>
            <button
              className="vitus-button vitus-button--primary"
              onClick={async () => {
                await fetch("/api/countries", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name: selectedCountry, value: draft }),
                });
                setCountries((c) => ({ ...c, [selectedCountry]: draft }));
                setSaved(true);
              }}
            >
              {t("save_changes")}
            </button>
            <button
              className="vitus-button vitus-button--default"
              onClick={async () => {
                await fetch(`/api/countries?name=${encodeURIComponent(selectedCountry)}`, { method: "DELETE" });
                const next = { ...countries };
                delete next[selectedCountry];
                setCountries(next);
                setSelectedCountry("");
                setDraft(null);
                setQuery("");
              }}
            >
              {t("delete_country")}
            </button>
          </div>
        </GlassCard>
      ) : (
        <div className="empty-state">{t("search_hint")}</div>
      )}
    </div>
  );
}

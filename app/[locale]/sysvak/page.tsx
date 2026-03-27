"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { GlassCard, StatusBadge } from "@/components/ui";
import type { Patient } from "@/lib/types";

export default function SysvakPage() {
  const t = useTranslations("sysvak");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState("");
  const [selectedNin, setSelectedNin] = useState("");

  useEffect(() => {
    fetch("/api/patients")
      .then((response) => response.json())
      .then((json) => {
        setPatients(json);
        setSelectedNin(json[0]?.nin ?? "");
      });
  }, []);

  const filtered = useMemo(
    () =>
      patients.filter(
        (patient) =>
          patient.name.toLowerCase().includes(query.toLowerCase()) || patient.nin.includes(query)
      ),
    [patients, query]
  );

  const selected = patients.find((patient) => patient.nin === selectedNin);
  const familyMembers = selected?.familyGroupId
    ? patients.filter((patient) => patient.familyGroupId === selected.familyGroupId)
    : selected
      ? [selected]
      : [];

  return (
    <div className="split-preview">
      <GlassCard title={t("title")} subtitle={t("subtitle")}>
        <div className="form-stack">
          <input
            className="vitus-input vitus-search"
            placeholder={t("search_placeholder")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="list-stack">
            {filtered.map((patient) => (
              <button
                key={patient.nin}
                className="choice-card"
                data-selected={patient.nin === selectedNin}
                onClick={() => setSelectedNin(patient.nin)}
              >
                <strong>{patient.name}</strong>
                <div className="section-meta">{patient.nin}</div>
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <GlassCard title={selected?.name ?? t("select_person")} subtitle={t("coverage_subtitle")}>
        {selected ? (
          <div className="card-stack">
            <div className="pill-row">
              <StatusBadge tone="ok">{selected.relationship}</StatusBadge>
              {familyMembers.map((member) => (
                <span key={member.nin} className="tag">
                  {member.name}
                </span>
              ))}
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t("date")}</th>
                    <th>{t("sysvak_code")}</th>
                    <th>{t("preparation")}</th>
                    <th>{t("dose")}</th>
                    <th>{t("registered_by")}</th>
                    <th>{t("batch")}</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.vaccinations.map((record) => (
                    <tr key={record.id}>
                      <td>{record.vaccinationDate}</td>
                      <td>{record.sysvakCode}</td>
                      <td>{record.preparate}</td>
                      <td>{record.doseNumber}</td>
                      <td>{record.registeringUnit}</td>
                      <td>{record.batchNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="empty-state">{t("select_patient_hint")}</div>
        )}
      </GlassCard>
    </div>
  );
}

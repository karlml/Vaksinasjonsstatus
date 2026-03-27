"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { GlassCard, StatusBadge } from "@/components/ui";
import type { Consultation } from "@/lib/types";

export default function DoctorReviewPage() {
  const t = useTranslations("doctor_review");
  const [consultations, setConsultations] = useState<Consultation[]>([]);

  useEffect(() => {
    fetch("/api/consultations")
      .then((response) => response.json())
      .then((json) => setConsultations(json));
  }, []);

  const queue = consultations.filter((item) => item.status === "doctor_review");

  return (
    <GlassCard title={t("title")} subtitle={t("subtitle")}>
      {queue.length === 0 ? (
        <div className="empty-state">{t("empty")}</div>
      ) : (
        <div className="list-stack">
          {queue.map((consultation) => (
            <div key={consultation.id} className="vitus-card" style={{ display: "grid", gap: 16 }}>
              <div className="section-head" style={{ marginBottom: 0 }}>
                <div>
                  <h3>{consultation.patientName}</h3>
                  <div className="section-meta">
                    {consultation.destinations
                      .map((destination) => `${destination.country} (${destination.durationWeeks} ${t("weeks")})`)
                      .join(", ")}
                  </div>
                </div>
                <StatusBadge tone="alert">{t("badge")}</StatusBadge>
              </div>
              <div className="tag-row">
                {consultation.flaggedReasons.map((reason) => (
                  <span key={reason} className="tag">
                    {reason}
                  </span>
                ))}
              </div>
              <p style={{ margin: 0 }}>{consultation.recommendations.summary}</p>
              <details>
                <summary>{t("see_details")}</summary>
                <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(consultation.travelForm, null, 2)}</pre>
              </details>
              <div className="pill-row">
                {["approved", "rejected", "booked"].map((status) => (
                  <button
                    key={status}
                    className="vitus-button vitus-button--secondary"
                    onClick={async () => {
                      await fetch("/api/consultations", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: consultation.id, status }),
                      });
                      setConsultations((current) =>
                        current.map((item) =>
                          item.id === consultation.id ? { ...item, status: status as Consultation["status"] } : item
                        )
                      );
                    }}
                  >
                    {t("set_as", { status })}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

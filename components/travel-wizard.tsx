"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, LogIn, Plus, ShieldAlert } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import type { Patient, Pharmacy, RecommendationResult, WizardPayload } from "@/lib/types";
import { GlassCard, StatusBadge } from "@/components/ui";
import { DURATION_BANDS, getDurationBandKey } from "@/components/travel-wizard/destination-search";

const activityOptions = [
  "backpacking",
  "forest_hiking",
  "animal_contact",
  "healthcare_work",
  "humanitarian_work",
  "student_exchange",
  "festival",
  "sailing",
  "sexual_risk",
] as const;

const tripTypeOptions = ["tourist", "business", "stay_with_locals"] as const;

const emptyPayload: WizardPayload = {
  applicantNin: "",
  dependants: [],
  destinations: [{ country: "Sverige", durationWeeks: 3 }],
  tripType: "tourist",
  stayWithLocals: false,
  simpleConditions: false,
  mainActivity: "",
  activities: [],
  travelMonth: "",
  areaDescription: "",
  needsMalariaMedication: false,
  feverOrInfection: false,
  highBloodPressure: false,
  neurologicalDisease: false,
  immunodeficiency: false,
  bleedingCondition: false,
  pregnant: false,
  breastfeeding: false,
  seriousAllergy: false,
  seriousAllergyDetails: "",
  vaccineOrEggAllergy: false,
  vaccineOrEggAllergyDetails: "",
  recentMedication: false,
  recentMedicationDetails: "",
  immunosuppressiveMedication: false,
  immunosuppressiveMedicationDetails: "",
  departureDate: "",
  additionalInformation: "",
};

type RecommendationResponse = {
  results: RecommendationResult[];
  consultation: { id: string; flaggedReasons: string[] };
};

function RecommendationResults({
  result,
  getDurationLabel,
  recommendedTitle,
  considerTitle,
  alreadyCoveredTitle,
  alertsTitle,
  showProtected,
}: {
  result: RecommendationResponse;
  getDurationLabel: (weeks: number) => string;
  recommendedTitle: string;
  considerTitle: string;
  alreadyCoveredTitle: string;
  alertsTitle: string;
  showProtected: boolean;
}) {
  return (
    <div className="card-stack">
      {result.results.map((entry) => (
        <GlassCard
          key={entry.patientNin}
          title={entry.patientName}
          subtitle={entry.destinations
            .map((d) => `${d.country} (${getDurationLabel(d.durationWeeks)})`)
            .join(", ")}
        >
          <div className="split-preview">
            <div className="card-stack">
              <div>
                <h3>{recommendedTitle}</h3>
                <div className="list-stack">
                  {entry.recommended.map((item) => (
                    <div key={`${item.id}-${item.reason}`} className="vitus-card">
                      <strong>{item.label}</strong>
                      <p style={{ marginBottom: 0, color: "var(--vitus-color-text-secondary)" }}>
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3>{considerTitle}</h3>
                <div className="list-stack">
                  {entry.consider.map((item) => (
                    <div key={`${item.id}-${item.reason}`} className="vitus-card">
                      <strong>{item.label}</strong>
                      <p style={{ marginBottom: 0, color: "var(--vitus-color-text-secondary)" }}>
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card-stack">
              {showProtected ? (
                <div>
                  <h3>{alreadyCoveredTitle}</h3>
                  <div className="list-stack">
                    {entry.protected.map((item) => (
                      <div key={`${item.id}-${item.reason}`} className="vitus-card">
                        <strong>{item.label}</strong>
                        <p style={{ marginBottom: 0, color: "var(--vitus-color-text-secondary)" }}>
                          {item.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              <div>
                <h3>{alertsTitle}</h3>
                <div className="list-stack">
                  {[...entry.alerts, ...entry.malaria].map((alert) => (
                    <div key={alert} className="vitus-card">
                      {alert}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

export function TravelWizard() {
  const t = useTranslations("wizard");
  const locale = useLocale();

  const stepKeys = [
    "steps.destinations",            // 0
    "steps.travel_details",          // 1
    "steps.health_declaration",      // 2
    "steps.recommendation_preview",  // 3 — pre-SYSVAK
    "steps.recommendation",          // 4 — post-SYSVAK
    "steps.departure_date",          // 5
    "steps.book_appointment",        // 6
  ] as const;

  const [step, setStep] = useState(0);
  const [countries, setCountries] = useState<string[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [payload, setPayload] = useState<WizardPayload>(emptyPayload);
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [preLoginResult, setPreLoginResult] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPreliminary, setLoadingPreliminary] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/countries").then((response) => response.json()),
      fetch("/api/patients").then((response) => response.json()),
      fetch("/api/pharmacies").then((response) => response.json()),
    ]).then(([countryMap, patientList, pharmacyList]) => {
      setCountries(Object.keys(countryMap));
      setPatients(patientList);
      setPharmacies(pharmacyList);
    });
  }, []);

  // Auto-run preliminary engine (no SYSVAK) when arriving at step 3
  useEffect(() => {
    if (step === 3) {
      const runPreliminary = async () => {
        setLoadingPreliminary(true);
        setPreLoginResult(null);
        try {
          const response = await fetch("/api/recommendations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, applicantNin: "", dependants: [] }),
          });
          const json = (await response.json()) as RecommendationResponse;
          setPreLoginResult(json);
        } finally {
          setLoadingPreliminary(false);
        }
      };
      runPreliminary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const applicant = useMemo(
    () => patients.find((patient) => patient.nin === payload.applicantNin),
    [patients, payload.applicantNin]
  );

  const familyMembers = useMemo(
    () => patients.filter((patient) => [payload.applicantNin, ...payload.dependants].includes(patient.nin)),
    [patients, payload]
  );

  const selectedPharmacy = pharmacies.find((pharmacy) => pharmacy.id === payload.selectedPharmacyId);

  const submitRecommendations = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as RecommendationResponse;
      setResult(json);
      setStep(4);
    } finally {
      setLoading(false);
    }
  };

  const goNext = async () => {
    if (step === 3) {
      await submitRecommendations();
      return;
    }
    setStep((current) => Math.min(current + 1, stepKeys.length - 1));
  };

  const toggleActivity = (activity: string) => {
    setPayload((current) => ({
      ...current,
      activities: current.activities.includes(activity)
        ? current.activities.filter((entry) => entry !== activity)
        : [...current.activities, activity],
    }));
  };

  const stepLabel = (index: number) => t(stepKeys[index]);
  const stepStatus = (index: number) =>
    index < step ? t("step_status.done") : index === step ? t("step_status.active") : t("step_status.next");

  const nextButtonLabel = () => {
    if (loading) return t("navigation.calculating");
    if (step === 6) return t("navigation.finish");
    if (step === 3) return t("navigation.check_missing");
    return t("navigation.next_step");
  };

  const nextButtonDisabled = loading || loadingPreliminary || (step === 3 && !payload.applicantNin);

  return (
    <div className="wizard-grid">
      <aside className="stepper">
        {stepKeys.map((key, index) => (
          <button key={key} data-active={index === step} onClick={() => setStep(index)}>
            <div style={{ fontWeight: 700 }}>
              {index + 1}. {stepLabel(index)}
            </div>
            <div className="stepper__meta" style={{ marginTop: 6 }}>
              {stepStatus(index)}
            </div>
          </button>
        ))}
      </aside>

      <div className="card-stack">
        <div className="stepper-mobile">
          <span className="stepper-mobile__num">{step + 1}</span>
          <span className="stepper-mobile__label">{stepLabel(step)}</span>
          <span className="stepper-mobile__total">
            {t("of")} {stepKeys.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {/* Step 0 — Destinations */}
            {step === 0 ? (
              <GlassCard title={t("steps.destinations")} subtitle={t("destinations.subtitle")}>
                <div className="form-stack">
                  {payload.destinations.map((destination, index) => (
                    <div key={`${destination.country}-${index}`} className="field-grid">
                      <div className="field">
                        <label>{t("destinations.country_label", { index: index + 1 })}</label>
                        <select
                          className="vitus-input"
                          value={destination.country}
                          onChange={(event) =>
                            setPayload((current) => ({
                              ...current,
                              destinations: current.destinations.map((entry, entryIndex) =>
                                entryIndex === index ? { ...entry, country: event.target.value } : entry
                              ),
                            }))
                          }
                        >
                          {countries.map((country) => (
                            <option key={country} value={country}>
                              {country}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>{t("destinations.duration_label")}</label>
                        <div className="flex gap-1.5">
                          {DURATION_BANDS.map((band) => (
                            <button
                              key={band.weeks}
                              type="button"
                              onClick={() =>
                                setPayload((current) => ({
                                  ...current,
                                  destinations: current.destinations.map((entry, entryIndex) =>
                                    entryIndex === index
                                      ? { ...entry, durationWeeks: band.weeks }
                                      : entry
                                  ),
                                }))
                              }
                              className={`flex-1 rounded border py-2 text-xs font-semibold transition ${
                                destination.durationWeeks === band.weeks
                                  ? "border-[var(--vitus-color-primary)] bg-[var(--vitus-color-primary-subtle,#f0fdf4)] text-[var(--vitus-color-primary)]"
                                  : "border-[var(--vitus-color-border)] bg-white text-[var(--vitus-color-text-secondary)] hover:border-[var(--vitus-color-primary)]"
                              }`}
                            >
                              {t(`destinations.${band.key}`)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                  {payload.destinations.length < 6 ? (
                    <button
                      className="vitus-button vitus-button--default"
                      onClick={() =>
                        setPayload((current) => ({
                          ...current,
                          destinations: [
                            ...current.destinations,
                            { country: countries[0] ?? "Sverige", durationWeeks: 3 },
                          ],
                        }))
                      }
                    >
                      <Plus size={16} /> {t("destinations.add_destination")}
                    </button>
                  ) : null}
                </div>
              </GlassCard>
            ) : null}

            {/* Step 1 — Travel Details */}
            {step === 1 ? (
              <GlassCard title={t("steps.travel_details")} subtitle={t("travel_details.subtitle")}>
                <div className="form-stack">
                  <div className="choice-grid">
                    {tripTypeOptions.map((tripType) => (
                      <button
                        key={tripType}
                        className="choice-card"
                        data-selected={payload.tripType === tripType}
                        onClick={() => setPayload((current) => ({ ...current, tripType }))}
                      >
                        <strong>{t(`trip_types.${tripType}`)}</strong>
                      </button>
                    ))}
                  </div>
                  <div className="pill-row">
                    {activityOptions.map((activity) => (
                      <button
                        key={activity}
                        className="choice-card"
                        data-selected={payload.activities.includes(activity)}
                        onClick={() => toggleActivity(activity)}
                      >
                        {t(`activities.${activity}`)}
                      </button>
                    ))}
                  </div>
                  <div className="pill-row">
                    <button
                      className="choice-card"
                      data-selected={payload.stayWithLocals}
                      onClick={() =>
                        setPayload((current) => ({ ...current, stayWithLocals: !current.stayWithLocals }))
                      }
                    >
                      {t("travel_details.stay_with_locals")}
                    </button>
                    <button
                      className="choice-card"
                      data-selected={payload.simpleConditions}
                      onClick={() =>
                        setPayload((current) => ({ ...current, simpleConditions: !current.simpleConditions }))
                      }
                    >
                      {t("travel_details.basic_conditions")}
                    </button>
                  </div>
                </div>
              </GlassCard>
            ) : null}

            {/* Step 2 — Health Declaration */}
            {step === 2 ? (
              <GlassCard title={t("steps.health_declaration")} subtitle={t("health.subtitle")}>
                <div className="field-grid">
                  {(
                    [
                      ["pregnant", "health.pregnant"],
                      ["breastfeeding", "health.breastfeeding"],
                      ["feverOrInfection", "health.fever_infection"],
                      ["bleedingCondition", "health.bleeding_condition"],
                      ["seriousAllergy", "health.serious_allergy"],
                      ["vaccineOrEggAllergy", "health.vaccine_egg_allergy"],
                      ["immunosuppressiveMedication", "health.immunosuppressive"],
                    ] as [keyof WizardPayload, string][]
                  ).map(([key, labelKey]) => (
                    <button
                      key={key}
                      className="choice-card"
                      data-selected={Boolean(payload[key])}
                      onClick={() =>
                        setPayload((current) => ({
                          ...current,
                          [key]: !current[key],
                        }))
                      }
                    >
                      {t(labelKey)}
                    </button>
                  ))}
                </div>
                <div className="field-grid" style={{ marginTop: 20 }}>
                  <div className="field">
                    <label>{t("health.allergy_details")}</label>
                    <textarea
                      className="vitus-input"
                      value={payload.seriousAllergyDetails}
                      onChange={(event) =>
                        setPayload((current) => ({ ...current, seriousAllergyDetails: event.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>{t("health.other_info")}</label>
                    <textarea
                      className="vitus-input"
                      value={payload.additionalInformation}
                      onChange={(event) =>
                        setPayload((current) => ({ ...current, additionalInformation: event.target.value }))
                      }
                    />
                  </div>
                </div>
              </GlassCard>
            ) : null}

            {/* Step 3 — Pre-login Recommendation + BankID */}
            {step === 3 ? (
              <GlassCard
                title={t("steps.recommendation_preview")}
                subtitle={t("recommendation.pre_login_subtitle")}
              >
                {loadingPreliminary ? (
                  <div className="empty-state">{t("recommendation.loading_hint")}</div>
                ) : preLoginResult ? (
                  <RecommendationResults
                    result={preLoginResult}
                    getDurationLabel={(weeks) => t(`destinations.${getDurationBandKey(weeks)}`)}
                    recommendedTitle={t("recommendation.recommended_title")}
                    considerTitle={t("recommendation.consider_title")}
                    alreadyCoveredTitle={t("recommendation.already_covered_title")}
                    alertsTitle={t("recommendation.alerts_title")}
                    showProtected={false}
                  />
                ) : null}

                {/* BankID mock login */}
                <div className="bankid-section">
                  <div className="bankid-card">
                    <div className="bankid-logo">BankID</div>
                    <div className="bankid-card__text">
                      <h3>{t("bankid.title")}</h3>
                      <p>{t("bankid.subtitle")}</p>
                    </div>
                  </div>

                  {applicant ? (
                    <div className="bankid-signed-in">
                      <span className="bankid-signed-in__dot" />
                      {t("bankid.signed_in_as")} {applicant.name}
                    </div>
                  ) : null}

                  <div className="field" style={{ marginBottom: 20 }}>
                    <label>{t("bankid.select_user")}</label>
                    <select
                      className="vitus-input"
                      value={payload.applicantNin}
                      onChange={(event) =>
                        setPayload((current) => ({
                          ...current,
                          applicantNin: event.target.value,
                          dependants: [],
                        }))
                      }
                    >
                      <option value="">{t("bankid.select_user_placeholder")}</option>
                      {patients.map((patient) => (
                        <option key={patient.nin} value={patient.nin}>
                          {patient.name} ({patient.nin})
                        </option>
                      ))}
                    </select>
                  </div>

                  {applicant ? (
                    <GlassCard
                      title={t("bankid.add_family_title")}
                      subtitle={t("bankid.add_family_subtitle")}
                    >
                      <div className="tag-row">
                        {patients
                          .filter(
                            (patient) =>
                              patient.familyGroupId &&
                              patient.familyGroupId === applicant.familyGroupId &&
                              patient.nin !== applicant.nin
                          )
                          .map((patient) => {
                            const selected = payload.dependants.includes(patient.nin);
                            return (
                              <button
                                key={patient.nin}
                                className="choice-card"
                                data-selected={selected}
                                onClick={() =>
                                  setPayload((current) => ({
                                    ...current,
                                    dependants: selected
                                      ? current.dependants.filter((nin) => nin !== patient.nin)
                                      : [...current.dependants, patient.nin],
                                  }))
                                }
                              >
                                {patient.name} ({patient.relationship})
                              </button>
                            );
                          })}
                      </div>
                      {familyMembers.length > 0 ? (
                        <div className="tag-row" style={{ marginTop: 12 }}>
                          {familyMembers.map((member) => (
                            <span key={member.nin} className="tag">
                              {member.name} · {member.nin}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </GlassCard>
                  ) : null}
                </div>
              </GlassCard>
            ) : null}

            {/* Step 4 — Full Recommendation (post-SYSVAK) */}
            {step === 4 ? (
              <GlassCard
                title={t("steps.recommendation")}
                subtitle={t("recommendation.post_login_subtitle")}
              >
                {result ? (
                  <div className="card-stack">
                    {result.consultation.flaggedReasons.length > 0 ? (
                      <StatusBadge tone="alert">
                        <ShieldAlert size={14} /> {t("recommendation.flagged_alert")}
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="ok">
                        <CheckCircle2 size={14} /> {t("recommendation.can_proceed")}
                      </StatusBadge>
                    )}
                    <RecommendationResults
                      result={result}
                      getDurationLabel={(weeks) => t(`destinations.${getDurationBandKey(weeks)}`)}
                      recommendedTitle={t("recommendation.recommended_title")}
                      considerTitle={t("recommendation.consider_title")}
                      alreadyCoveredTitle={t("recommendation.already_covered_title")}
                      alertsTitle={t("recommendation.alerts_title")}
                      showProtected={true}
                    />
                  </div>
                ) : (
                  <div className="empty-state">{t("recommendation.run_engine_hint")}</div>
                )}
              </GlassCard>
            ) : null}

            {/* Step 5 — Departure Date */}
            {step === 5 ? (
              <GlassCard title={t("steps.departure_date")} subtitle={t("departure.subtitle")}>
                <div className="field-grid">
                  <div className="field">
                    <label>{t("departure.departure_date")}</label>
                    <input
                      className="vitus-input"
                      type="date"
                      value={payload.departureDate}
                      onChange={(event) =>
                        setPayload((current) => ({ ...current, departureDate: event.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>{t("departure.malaria_medication")}</label>
                    <button
                      className="choice-card"
                      data-selected={payload.needsMalariaMedication}
                      onClick={() =>
                        setPayload((current) => ({
                          ...current,
                          needsMalariaMedication: !current.needsMalariaMedication,
                        }))
                      }
                    >
                      {payload.needsMalariaMedication ? t("departure.yes") : t("departure.no")}
                    </button>
                  </div>
                </div>
              </GlassCard>
            ) : null}

            {/* Step 6 — Book Appointment */}
            {step === 6 ? (
              <GlassCard title={t("steps.book_appointment")} subtitle={t("booking.subtitle")}>
                <div className="field-grid">
                  <div className="field">
                    <label>{t("booking.select_pharmacy")}</label>
                    <select
                      className="vitus-input"
                      value={payload.selectedPharmacyId ?? ""}
                      onChange={(event) =>
                        setPayload((current) => ({ ...current, selectedPharmacyId: Number(event.target.value) }))
                      }
                    >
                      <option value="">{t("booking.select_pharmacy")}</option>
                      {pharmacies.map((pharmacy) => (
                        <option key={pharmacy.id} value={pharmacy.id}>
                          {pharmacy.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>{t("booking.available_times")}</label>
                    <select
                      className="vitus-input"
                      value={payload.selectedSlot ?? ""}
                      onChange={(event) =>
                        setPayload((current) => ({ ...current, selectedSlot: event.target.value }))
                      }
                    >
                      <option value="">{t("booking.select_time")}</option>
                      {selectedPharmacy?.availableSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {new Date(slot).toLocaleString(locale === "no" ? "nb-NO" : "en-GB")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {payload.selectedSlot ? (
                  <GlassCard
                    title={t("booking.confirmation_title")}
                    subtitle={t("booking.confirmation_subtitle")}
                  >
                    <div className="tag-row">
                      <span className="tag">
                        <CalendarDays size={14} />
                        {selectedPharmacy?.name}
                      </span>
                      <span className="tag">
                        {payload.selectedSlot
                          ? new Date(payload.selectedSlot).toLocaleString(locale === "no" ? "nb-NO" : "en-GB")
                          : ""}
                      </span>
                    </div>
                  </GlassCard>
                ) : null}
              </GlassCard>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="pill-row">
          <button
            className="vitus-button vitus-button--default"
            disabled={step === 0}
            onClick={() => setStep((current) => current - 1)}
          >
            {t("navigation.back")}
          </button>
          <button
            className="vitus-button vitus-button--primary"
            onClick={goNext}
            disabled={nextButtonDisabled}
          >
            {step === 3 ? <LogIn size={16} /> : null}
            {nextButtonLabel()}
          </button>
        </div>
      </div>
    </div>
  );
}

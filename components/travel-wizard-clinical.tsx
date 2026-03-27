"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Fingerprint,
  Globe,
  Heart,
  Lightbulb,
  Lock,
  LogIn,
  MapPin,
  Plane,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import type { Patient, Pharmacy, RecommendationResult, WizardPayload } from "@/lib/types";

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

const tripTypeIcons: Record<string, React.ReactNode> = {
  tourist: <Globe size={20} />,
  business: <Plane size={20} />,
  stay_with_locals: <Users size={20} />,
};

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

const DURATION_BANDS = [
  { weeks: 0, key: "duration_under_1_week" },
  { weeks: 3, key: "duration_1_4_weeks" },
  { weeks: 6, key: "duration_4_8_weeks" },
  { weeks: 12, key: "duration_over_8_weeks" },
] as const;

const getDurationBandKey = (weeks: number): string => {
  if (weeks <= 0) return "duration_under_1_week";
  if (weeks <= 4) return "duration_1_4_weeks";
  if (weeks <= 8) return "duration_4_8_weeks";
  return "duration_over_8_weeks";
};

// ── Shared micro-components ───────────────────────────────────────────────

function ExpertTip({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-clinical-amber-100 bg-clinical-amber-50 p-4">
      <Lightbulb size={18} className="mt-0.5 shrink-0 text-clinical-amber-500" />
      <p className="text-sm leading-relaxed text-stone-700">{children}</p>
    </div>
  );
}

function StepperSidebar({
  stepKeys,
  currentStep,
  onStepClick,
  t,
}: {
  stepKeys: readonly string[];
  currentStep: number;
  onStepClick: (i: number) => void;
  t: (key: string) => string;
}) {
  const stepStatus = (i: number) =>
    i < currentStep ? "done" : i === currentStep ? "active" : "upcoming";

  return (
    <aside className="sticky top-28 hidden shrink-0 basis-64 lg:block">
      <nav className="flex flex-col gap-1.5">
        {stepKeys.map((key, i) => {
          const status = stepStatus(i);
          return (
            <button
              key={key}
              onClick={() => onStepClick(i)}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200 ${
                status === "active"
                  ? "bg-forest-900 text-white shadow-md shadow-forest-900/20"
                  : status === "done"
                    ? "bg-forest-50 text-forest-800 hover:bg-forest-100"
                    : "text-stone-400 hover:bg-stone-50 hover:text-stone-600"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  status === "active"
                    ? "bg-white/20 text-white"
                    : status === "done"
                      ? "bg-forest-200 text-forest-900"
                      : "bg-stone-100 text-stone-400"
                }`}
              >
                {status === "done" ? <Check size={14} /> : i + 1}
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{t(key)}</div>
                {status === "active" && (
                  <div className="text-xs font-medium text-white/70">Current step</div>
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

function MobileStepper({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label: string;
}) {
  return (
    <div className="mb-6 flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3 lg:hidden">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-900 text-sm font-bold text-white">
        {current + 1}
      </span>
      <span className="text-sm font-semibold text-stone-800">{label}</span>
      <span className="ml-auto text-xs text-stone-400">
        {current + 1} / {total}
      </span>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="font-[var(--font-manrope)] text-2xl font-bold tracking-tight text-forest-950">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{subtitle}</p>
      )}
    </div>
  );
}

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm shadow-stone-900/[0.04] ${className}`}
    >
      {children}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────

export function TravelWizardClinical() {
  const t = useTranslations("wizard");
  const locale = useLocale();

  const stepKeys = [
    "steps.destinations",
    "steps.travel_details",
    "steps.health_declaration",
    "steps.recommendation_preview",
    "steps.recommendation",
    "steps.departure_date",
    "steps.book_appointment",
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
      fetch("/api/countries").then((r) => r.json()),
      fetch("/api/patients").then((r) => r.json()),
      fetch("/api/pharmacies").then((r) => r.json()),
    ]).then(([countryMap, patientList, pharmacyList]) => {
      setCountries(Object.keys(countryMap));
      setPatients(patientList);
      setPharmacies(pharmacyList);
    });
  }, []);

  useEffect(() => {
    if (step === 3) {
      const run = async () => {
        setLoadingPreliminary(true);
        setPreLoginResult(null);
        try {
          const r = await fetch("/api/recommendations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, applicantNin: "", dependants: [] }),
          });
          setPreLoginResult(await r.json());
        } finally {
          setLoadingPreliminary(false);
        }
      };
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const applicant = useMemo(
    () => patients.find((p) => p.nin === payload.applicantNin),
    [patients, payload.applicantNin],
  );
  const familyMembers = useMemo(
    () =>
      patients.filter((p) =>
        [payload.applicantNin, ...payload.dependants].includes(p.nin),
      ),
    [patients, payload],
  );
  const selectedPharmacy = pharmacies.find(
    (p) => p.id === payload.selectedPharmacyId,
  );

  const submitRecommendations = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setResult(await r.json());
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
    setStep((s) => Math.min(s + 1, stepKeys.length - 1));
  };

  const nextDisabled =
    loading || loadingPreliminary || (step === 3 && !payload.applicantNin);

  const nextLabel = () => {
    if (loading) return t("navigation.calculating");
    if (step === 6) return t("navigation.finish");
    if (step === 3) return t("navigation.check_missing");
    return t("navigation.next_step");
  };

  const toggleActivity = (a: string) =>
    setPayload((p) => ({
      ...p,
      activities: p.activities.includes(a)
        ? p.activities.filter((x) => x !== a)
        : [...p.activities, a],
    }));

  // ── Step renderers ────────────────────────────────────────────────────

  const renderDestinations = () => (
    <Card>
      <SectionHeader
        title={t("steps.destinations")}
        subtitle={t("destinations.subtitle")}
      />
      <div className="space-y-4">
        {payload.destinations.map((dest, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-xl border border-stone-100 bg-stone-50 p-4"
          >
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
                  {t("destinations.country_label", { index: i + 1 })}
                </label>
                <div className="relative">
                  <MapPin
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <select
                    className="h-11 w-full appearance-none rounded-lg border border-stone-200 bg-white pl-9 pr-3 text-sm font-medium text-stone-800 transition focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                    value={dest.country}
                    onChange={(e) =>
                      setPayload((p) => ({
                        ...p,
                        destinations: p.destinations.map((d, di) =>
                          di === i ? { ...d, country: e.target.value } : d,
                        ),
                      }))
                    }
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {payload.destinations.length > 1 && (
                <button
                  onClick={() =>
                    setPayload((p) => ({
                      ...p,
                      destinations: p.destinations.filter((_, di) => di !== i),
                    }))
                  }
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-400 transition hover:border-clinical-red-600 hover:bg-clinical-red-50 hover:text-clinical-red-600"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
                {t("destinations.duration_label")}
              </label>
              <div className="flex gap-1.5">
                {DURATION_BANDS.map((band) => (
                  <button
                    key={band.weeks}
                    type="button"
                    onClick={() =>
                      setPayload((p) => ({
                        ...p,
                        destinations: p.destinations.map((d, di) =>
                          di === i ? { ...d, durationWeeks: band.weeks } : d,
                        ),
                      }))
                    }
                    className={`flex-1 rounded-lg border px-2 py-2.5 text-xs font-semibold leading-tight transition ${
                      dest.durationWeeks === band.weeks
                        ? "border-forest-500 bg-forest-50 text-forest-700 ring-2 ring-forest-500/20"
                        : "border-stone-200 bg-white text-stone-500 hover:border-forest-300 hover:text-forest-600"
                    }`}
                  >
                    {t(`destinations.${band.key}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
        {payload.destinations.length < 6 && (
          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-200 py-3 text-sm font-semibold text-stone-500 transition hover:border-forest-400 hover:bg-forest-50 hover:text-forest-700"
            onClick={() =>
              setPayload((p) => ({
                ...p,
                destinations: [
                  ...p.destinations,
                  { country: countries[0] ?? "Sverige", durationWeeks: 3 },
                ],
              }))
            }
          >
            <Plus size={16} /> {t("destinations.add_destination")}
          </button>
        )}
      </div>
      <div className="mt-5">
        <ExpertTip>
          Vaccine requirements vary significantly between countries. Add all stops —
          even short layovers in risk areas may require protection.
        </ExpertTip>
      </div>
    </Card>
  );

  const renderTravelDetails = () => (
    <Card>
      <SectionHeader
        title={t("steps.travel_details")}
        subtitle={t("travel_details.subtitle")}
      />
      <div className="space-y-8">
        {/* Trip type */}
        <div>
          <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-stone-400">
            Trip type
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {tripTypeOptions.map((type) => (
              <button
                key={type}
                onClick={() => setPayload((p) => ({ ...p, tripType: type }))}
                className={`group flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition-all duration-200 ${
                  payload.tripType === type
                    ? "border-forest-700 bg-forest-50 text-forest-900 shadow-sm shadow-forest-900/10"
                    : "border-stone-100 bg-white text-stone-600 hover:border-stone-200 hover:shadow-sm"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                    payload.tripType === type
                      ? "bg-forest-700 text-white"
                      : "bg-stone-100 text-stone-400 group-hover:bg-stone-200"
                  }`}
                >
                  {tripTypeIcons[type]}
                </span>
                {t(`trip_types.${type}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Activities */}
        <div>
          <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-stone-400">
            Activities
          </label>
          <div className="flex flex-wrap gap-2">
            {activityOptions.map((a) => {
              const active = payload.activities.includes(a);
              return (
                <button
                  key={a}
                  onClick={() => toggleActivity(a)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                    active
                      ? "border-forest-600 bg-forest-700 text-white shadow-sm shadow-forest-900/20"
                      : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50"
                  }`}
                >
                  {active && <Check size={14} />}
                  {t(`activities.${a}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { key: "stayWithLocals", label: t("travel_details.stay_with_locals") },
            { key: "simpleConditions", label: t("travel_details.basic_conditions") },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() =>
                setPayload((p) => ({ ...p, [key]: !p[key as keyof WizardPayload] }))
              }
              className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all ${
                payload[key as keyof WizardPayload]
                  ? "border-forest-600 bg-forest-50 text-forest-900"
                  : "border-stone-100 text-stone-600 hover:border-stone-200"
              }`}
            >
              {label}
              <ToggleSwitch on={Boolean(payload[key as keyof WizardPayload])} />
            </button>
          ))}
        </div>
      </div>
    </Card>
  );

  const renderHealth = () => {
    const healthFields: [keyof WizardPayload, string][] = [
      ["pregnant", "health.pregnant"],
      ["breastfeeding", "health.breastfeeding"],
      ["feverOrInfection", "health.fever_infection"],
      ["bleedingCondition", "health.bleeding_condition"],
      ["seriousAllergy", "health.serious_allergy"],
      ["vaccineOrEggAllergy", "health.vaccine_egg_allergy"],
      ["immunosuppressiveMedication", "health.immunosuppressive"],
    ];

    return (
      <Card>
        <SectionHeader
          title={t("steps.health_declaration")}
          subtitle={t("health.subtitle")}
        />
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {healthFields.map(([key, labelKey]) => {
              const active = Boolean(payload[key]);
              return (
                <button
                  key={key}
                  onClick={() =>
                    setPayload((p) => ({ ...p, [key]: !p[key] }))
                  }
                  className={`flex items-center justify-between rounded-xl border-2 px-4 py-3.5 text-left text-sm font-medium transition-all duration-200 ${
                    active
                      ? "border-clinical-amber-400 bg-clinical-amber-50 text-stone-800"
                      : "border-stone-100 text-stone-600 hover:border-stone-200"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {active && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-clinical-amber-400 text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                    {t(labelKey)}
                  </span>
                  <ToggleSwitch on={active} tone="amber" />
                </button>
              );
            })}
          </div>

          {/* Progressive disclosure: extra textareas */}
          <AnimatePresence>
            {(payload.seriousAllergy || payload.vaccineOrEggAllergy) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 rounded-xl border border-clinical-amber-100 bg-clinical-amber-50/50 p-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-500">
                      {t("health.allergy_details")}
                    </label>
                    <textarea
                      className="w-full rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-700 transition focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                      rows={3}
                      value={payload.seriousAllergyDetails}
                      onChange={(e) =>
                        setPayload((p) => ({
                          ...p,
                          seriousAllergyDetails: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
              {t("health.other_info")}
            </label>
            <textarea
              className="w-full rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-700 transition focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
              rows={3}
              value={payload.additionalInformation}
              onChange={(e) =>
                setPayload((p) => ({
                  ...p,
                  additionalInformation: e.target.value,
                }))
              }
            />
          </div>
        </div>
      </Card>
    );
  };

  const renderPreLogin = () => (
    <div className="space-y-6">
      <Card>
        <SectionHeader
          title={t("steps.recommendation_preview")}
          subtitle={t("recommendation.pre_login_subtitle")}
        />
        {loadingPreliminary ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-stone-200 py-12 text-sm text-stone-400">
            <Loader />
            <span className="ml-3">{t("recommendation.loading_hint")}</span>
          </div>
        ) : preLoginResult ? (
          <RecommendationCards
            result={preLoginResult}
            t={t}
            showProtected={false}
          />
        ) : null}
      </Card>

      {/* BankID section */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm shadow-stone-900/[0.04]">
        {/* Premium BankID banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#001d3d] via-[#003566] to-[#0066cc] px-6 py-7">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-white/[0.03]" />

          <div className="relative flex items-start gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 shadow-lg shadow-black/10 backdrop-blur-sm">
              <Fingerprint size={26} className="text-white/90" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-widest text-white/80">
                  BankID
                </span>
                <Lock size={12} className="text-white/40" />
              </div>
              <h3 className="text-[17px] font-bold leading-snug text-white">
                {t("bankid.title")}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-white/60">
                {t("bankid.subtitle")}
              </p>
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {applicant && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-5"
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-forest-200/80 bg-forest-50/80 px-4 py-2 text-[13px] font-semibold text-forest-800">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400 opacity-60" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-mint-500" />
                  </span>
                  {t("bankid.signed_in_as")} {applicant.name}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-5">
            {/* User select */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400">
                <Users size={12} />
                {t("bankid.select_user")}
              </label>
              <div className="relative">
                <select
                  className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-stone-200 bg-stone-50/50 px-4 pr-10 text-sm font-medium text-stone-800 transition hover:border-stone-300 focus:border-forest-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                  value={payload.applicantNin}
                  onChange={(e) =>
                    setPayload((p) => ({
                      ...p,
                      applicantNin: e.target.value,
                      dependants: [],
                    }))
                  }
                >
                  <option value="">{t("bankid.select_user_placeholder")}</option>
                  {patients.map((p) => (
                    <option key={p.nin} value={p.nin}>
                      {p.name} ({p.nin})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
              </div>
            </div>

            {/* Family members */}
            <AnimatePresence>
              {applicant && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl border border-stone-100 bg-gradient-to-b from-stone-50/80 to-white p-5">
                    <div className="mb-1 flex items-center gap-2">
                      <UserPlus size={14} className="text-stone-400" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                        {t("bankid.add_family_title")}
                      </h4>
                    </div>
                    <p className="mb-4 text-[13px] leading-relaxed text-stone-500">
                      {t("bankid.add_family_subtitle")}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {patients
                        .filter(
                          (p) =>
                            p.familyGroupId &&
                            p.familyGroupId === applicant.familyGroupId &&
                            p.nin !== applicant.nin,
                        )
                        .map((p) => {
                          const selected = payload.dependants.includes(p.nin);
                          return (
                            <button
                              key={p.nin}
                              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                                selected
                                  ? "border-forest-600 bg-forest-700 text-white shadow-sm shadow-forest-900/20"
                                  : "border-stone-200 bg-white text-stone-600 shadow-sm shadow-stone-900/[0.03] hover:border-forest-300 hover:bg-forest-50/50 hover:text-forest-700"
                              }`}
                              onClick={() =>
                                setPayload((cur) => ({
                                  ...cur,
                                  dependants: selected
                                    ? cur.dependants.filter((n) => n !== p.nin)
                                    : [...cur.dependants, p.nin],
                                }))
                              }
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-md text-xs transition-colors ${
                                  selected
                                    ? "bg-white/20 text-white"
                                    : "bg-stone-100 text-stone-400"
                                }`}
                              >
                                {selected ? (
                                  <Check size={12} strokeWidth={3} />
                                ) : (
                                  <Plus size={12} />
                                )}
                              </span>
                              {p.name}
                              <span
                                className={`text-xs ${selected ? "text-white/60" : "text-stone-400"}`}
                              >
                                {p.relationship}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                    <AnimatePresence>
                      {familyMembers.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-4 flex flex-wrap gap-2"
                        >
                          {familyMembers.map((m) => (
                            <span
                              key={m.nin}
                              className="inline-flex items-center gap-1.5 rounded-full bg-forest-100/80 px-3 py-1.5 text-xs font-semibold text-forest-800"
                            >
                              <CheckCircle2
                                size={12}
                                className="text-forest-600"
                              />
                              {m.name}
                              <span className="text-forest-500">·</span>
                              <span className="font-normal text-forest-600">
                                {m.nin}
                              </span>
                            </span>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPostLogin = () => (
    <Card>
      <SectionHeader
        title={t("steps.recommendation")}
        subtitle={t("recommendation.post_login_subtitle")}
      />
      {result ? (
        <div className="space-y-5">
          {result.consultation.flaggedReasons.length > 0 ? (
            <div className="flex items-center gap-2 rounded-lg bg-clinical-red-50 px-4 py-2.5 text-sm font-bold text-clinical-red-600">
              <ShieldAlert size={16} />
              {t("recommendation.flagged_alert")}
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-forest-50 px-4 py-2.5 text-sm font-bold text-forest-800">
              <ShieldCheck size={16} />
              {t("recommendation.can_proceed")}
            </div>
          )}
          <RecommendationCards result={result} t={t} showProtected />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-stone-200 py-12 text-center text-sm text-stone-400">
          {t("recommendation.run_engine_hint")}
        </div>
      )}
    </Card>
  );

  const renderDeparture = () => (
    <Card>
      <SectionHeader
        title={t("steps.departure_date")}
        subtitle={t("departure.subtitle")}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
            {t("departure.departure_date")}
          </label>
          <div className="relative">
            <CalendarDays
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="date"
              className="h-11 w-full rounded-lg border border-stone-200 bg-white pl-9 pr-3 text-sm font-medium text-stone-800 transition focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
              value={payload.departureDate}
              onChange={(e) =>
                setPayload((p) => ({ ...p, departureDate: e.target.value }))
              }
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
            {t("departure.malaria_medication")}
          </label>
          <button
            className={`flex h-11 w-full items-center justify-between rounded-lg border-2 px-4 text-sm font-semibold transition ${
              payload.needsMalariaMedication
                ? "border-forest-600 bg-forest-50 text-forest-900"
                : "border-stone-200 text-stone-600 hover:border-stone-300"
            }`}
            onClick={() =>
              setPayload((p) => ({
                ...p,
                needsMalariaMedication: !p.needsMalariaMedication,
              }))
            }
          >
            {payload.needsMalariaMedication
              ? t("departure.yes")
              : t("departure.no")}
            <ToggleSwitch on={payload.needsMalariaMedication} />
          </button>
        </div>
      </div>
      <div className="mt-5">
        <ExpertTip>
          Some vaccines require 2–4 weeks to provide full protection. Book your
          appointment as early as possible before your departure date.
        </ExpertTip>
      </div>
    </Card>
  );

  const renderBooking = () => (
    <Card>
      <SectionHeader
        title={t("steps.book_appointment")}
        subtitle={t("booking.subtitle")}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
            {t("booking.select_pharmacy")}
          </label>
          <select
            className="h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm font-medium text-stone-800 transition focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
            value={payload.selectedPharmacyId ?? ""}
            onChange={(e) =>
              setPayload((p) => ({
                ...p,
                selectedPharmacyId: Number(e.target.value),
              }))
            }
          >
            <option value="">{t("booking.select_pharmacy")}</option>
            {pharmacies.map((ph) => (
              <option key={ph.id} value={ph.id}>
                {ph.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-400">
            {t("booking.available_times")}
          </label>
          <select
            className="h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm font-medium text-stone-800 transition focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
            value={payload.selectedSlot ?? ""}
            onChange={(e) =>
              setPayload((p) => ({ ...p, selectedSlot: e.target.value }))
            }
          >
            <option value="">{t("booking.select_time")}</option>
            {selectedPharmacy?.availableSlots.map((slot) => (
              <option key={slot} value={slot}>
                {new Date(slot).toLocaleString(
                  locale === "no" ? "nb-NO" : "en-GB",
                )}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Booking confirmation */}
      <AnimatePresence>
        {payload.selectedSlot && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mt-6"
          >
            <div className="rounded-xl border border-forest-200 bg-forest-50 p-5">
              <h3 className="mb-1 text-sm font-bold text-forest-900">
                {t("booking.confirmation_title")}
              </h3>
              <p className="mb-4 text-xs text-forest-700/70">
                {t("booking.confirmation_subtitle")}
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-forest-800 shadow-sm">
                  <CalendarDays size={13} />
                  {selectedPharmacy?.name}
                </span>
                <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-forest-800 shadow-sm">
                  {payload.selectedSlot
                    ? new Date(payload.selectedSlot).toLocaleString(
                        locale === "no" ? "nb-NO" : "en-GB",
                      )
                    : ""}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );

  const stepRenderer: Record<number, () => React.ReactNode> = {
    0: renderDestinations,
    1: renderTravelDetails,
    2: renderHealth,
    3: renderPreLogin,
    4: renderPostLogin,
    5: renderDeparture,
    6: renderBooking,
  };

  return (
    <div className="flex gap-8 font-[family-name:var(--font-manrope)]">
      <StepperSidebar
        stepKeys={stepKeys}
        currentStep={step}
        onStepClick={setStep}
        t={t}
      />

      <div className="min-w-0 flex-1">
        <MobileStepper
          current={step}
          total={stepKeys.length}
          label={t(stepKeys[step])}
        />

        {/* Progress bar */}
        <div className="mb-6 h-1 overflow-hidden rounded-full bg-stone-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-forest-800 to-forest-500"
            animate={{ width: `${((step + 1) / stepKeys.length) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {stepRenderer[step]?.()}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between">
          <button
            className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-700 disabled:opacity-0"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
          >
            <ChevronRight size={16} className="rotate-180" />
            {t("navigation.back")}
          </button>
          <button
            className="flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white shadow-md shadow-forest-900/20 transition hover:bg-forest-800 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none"
            onClick={goNext}
            disabled={nextDisabled}
          >
            {step === 3 && <LogIn size={16} />}
            {nextLabel()}
            {step !== 6 && !loading && <ChevronRight size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Small helpers ─────────────────────────────────────────────────────────

function ToggleSwitch({
  on,
  tone = "green",
}: {
  on: boolean;
  tone?: "green" | "amber";
}) {
  const bg = on
    ? tone === "amber"
      ? "bg-clinical-amber-400"
      : "bg-forest-700"
    : "bg-stone-200";
  return (
    <span className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${bg}`}>
      <span
        className={`inline-block h-3.5 w-3.5 translate-y-[3px] rounded-full bg-white shadow transition-transform duration-200 ${
          on ? "translate-x-[18px]" : "translate-x-[3px]"
        }`}
      />
    </span>
  );
}

function Loader() {
  return (
    <svg
      className="h-5 w-5 animate-spin text-forest-600"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

function RecommendationCards({
  result,
  t,
  showProtected,
}: {
  result: RecommendationResponse;
  t: (key: string) => string;
  showProtected: boolean;
}) {
  return (
    <div className="space-y-6">
      {result.results.map((entry) => (
        <div
          key={entry.patientNin}
          className="rounded-xl border border-stone-100 bg-stone-50/50"
        >
          {/* Patient header */}
          <div className="border-b border-stone-100 px-5 py-4">
            <h3 className="text-base font-bold text-stone-800">
              {entry.patientName}
            </h3>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {entry.destinations.map((d, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-stone-500 shadow-sm"
                >
                  <MapPin size={10} />
                  {d.country} ({t(`destinations.${getDurationBandKey(d.durationWeeks)}`)})
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-px bg-stone-100 lg:grid-cols-2">
            {/* Recommended */}
            <div className="bg-white p-5">
              <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-700">
                <CheckCircle2 size={14} />
                {t("recommendation.recommended_title")}
              </h4>
              <div className="space-y-2">
                {entry.recommended.map((item) => (
                  <div
                    key={`${item.id}-${item.reason}`}
                    className="rounded-lg border border-forest-100 bg-forest-50/50 p-3"
                  >
                    <div className="text-sm font-semibold text-forest-900">
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      {item.reason}
                    </div>
                  </div>
                ))}
                {entry.recommended.length === 0 && (
                  <p className="text-xs italic text-stone-400">—</p>
                )}
              </div>
            </div>

            {/* Consider */}
            <div className="bg-white p-5">
              <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-clinical-amber-500">
                <Lightbulb size={14} />
                {t("recommendation.consider_title")}
              </h4>
              <div className="space-y-2">
                {entry.consider.map((item) => (
                  <div
                    key={`${item.id}-${item.reason}`}
                    className="rounded-lg border border-clinical-amber-100 bg-clinical-amber-50/50 p-3"
                  >
                    <div className="text-sm font-semibold text-stone-800">
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      {item.reason}
                    </div>
                  </div>
                ))}
                {entry.consider.length === 0 && (
                  <p className="text-xs italic text-stone-400">—</p>
                )}
              </div>
            </div>

            {/* Already covered */}
            {showProtected && (
              <div className="bg-white p-5">
                <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400">
                  <ShieldCheck size={14} />
                  {t("recommendation.already_covered_title")}
                </h4>
                <div className="space-y-2">
                  {entry.protected.map((item) => (
                    <div
                      key={`${item.id}-${item.reason}`}
                      className="rounded-lg border border-stone-100 bg-stone-50 p-3"
                    >
                      <div className="text-sm font-semibold text-stone-600">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs text-stone-400">
                        {item.reason}
                      </div>
                    </div>
                  ))}
                  {entry.protected.length === 0 && (
                    <p className="text-xs italic text-stone-400">—</p>
                  )}
                </div>
              </div>
            )}

            {/* Alerts */}
            {(entry.alerts.length > 0 || entry.malaria.length > 0) && (
              <div className="bg-white p-5">
                <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-clinical-red-600">
                  <ShieldAlert size={14} />
                  {t("recommendation.alerts_title")}
                </h4>
                <div className="space-y-2">
                  {[...entry.alerts, ...entry.malaria].map((alert) => (
                    <div
                      key={alert}
                      className="rounded-lg border border-clinical-red-100 bg-clinical-red-50 p-3 text-sm text-stone-700"
                    >
                      {alert}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

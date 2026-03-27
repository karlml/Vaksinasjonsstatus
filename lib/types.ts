export type ThemeHeading = {
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
};

export type VitusTheme = {
  id: string;
  name: string;
  isActive?: boolean;
  guidelines?: string;
  assets: {
    logoSvg: string;
    logoPng: string;
    favicon: string;
    manifest: string;
  };
  colors: {
    brand: Record<string, string>;
    neutral: Record<string, string>;
    semantic: Record<string, string>;
  };
  typography: {
    fontFamily: Record<string, string>;
    fontWeight: Record<string, number>;
    fontSize: Record<string, string>;
    lineHeight: Record<string, string>;
    headings: Record<"h1" | "h2" | "h3" | "h4", ThemeHeading>;
    mobileHeadings: Record<"h1" | "h2" | "h3" | "h4", ThemeHeading>;
  };
  spacing: Record<string, string>;
  radius: Record<string, string>;
  shadows: Record<string, string>;
  components: {
    button: {
      primary: Record<string, string | number>;
      secondary: Record<string, string | number>;
      default: Record<string, string | number>;
    };
    input: Record<string, string>;
    search: Record<string, string>;
    card: Record<string, string>;
    badge: Record<string, string>;
    header: Record<string, string>;
    footer: Record<string, string>;
  };
};

export type VaccineCountry = {
  anbefalt_alle: string[];
  anbefalt_mange: string[];
  individuell_risiko: string[];
  malaria: string | null;
  spesielle_krav: string[];
};

export type VaccineMapperEntry = {
  id: string;
  display_name: string;
  aliases: string[];
  sysvak_codes: string[];
  preparates: string[];
  duration_years: number;
  required_doses: number;
  is_booster: boolean;
  coverage_rule: string;
};

export type EngineConfig = {
  id: string;
  offers_yellow_fever: boolean;
  duration_thresholds: Record<string, number>;
  activities: Record<string, string[]>;
  conditions: Record<
    string,
    {
      recommended_for_many_multiplier: number;
      individual_risk_boost: boolean;
    }
  >;
  doctor_review_flags: string[];
  rule_overrides: Record<string, { extra_questions?: string[]; force_consider?: string[]; alerts?: string[] }>;
};

export type VaccinationRecord = {
  id: number;
  sysvakCode: string;
  preparate: string;
  doseNumber: number;
  vaccinationDate: string;
  registeringUnit: string;
  batchNumber: string;
};

export type Patient = {
  id: number;
  nin: string;
  name: string;
  birthDate: string;
  familyGroupId: string | null;
  relationship: "self" | "guardian" | "child";
  vaccinations: VaccinationRecord[];
};

export type Destination = {
  country: string;
  durationWeeks: number;
};

export type Consultation = {
  id: string;
  patientNin: string;
  patientName: string;
  familyMembers: string[];
  destinations: Destination[];
  travelForm: Record<string, unknown>;
  recommendations: {
    summary: string;
    doctorReviewRequired: boolean;
    details?: RecommendationResult[];
  };
  status: "draft" | "submitted" | "doctor_review" | "approved" | "booked" | "rejected";
  flaggedReasons: string[];
  createdAt: string;
};

export type Pharmacy = {
  id: number;
  name: string;
  address: string;
  city: string;
  availableSlots: string[];
};

export type RecommendationItem = {
  id: string;
  label: string;
  reason: string;
  status: "anbefales" | "vurderes" | "protected" | "missing" | "booster";
};

export type RecommendationResult = {
  patientNin: string;
  patientName: string;
  destinations: Destination[];
  recommended: RecommendationItem[];
  consider: RecommendationItem[];
  protected: RecommendationItem[];
  malaria: string[];
  alerts: string[];
  doctorReviewFlags: string[];
};

export type WizardPayload = {
  applicantNin: string;
  dependants: string[];
  destinations: Destination[];
  tripType: string;
  stayWithLocals: boolean;
  simpleConditions: boolean;
  mainActivity: string;
  activities: string[];
  travelMonth: string;
  areaDescription: string;
  needsMalariaMedication: boolean;
  feverOrInfection: boolean;
  highBloodPressure: boolean;
  neurologicalDisease: boolean;
  immunodeficiency: boolean;
  bleedingCondition: boolean;
  pregnant: boolean;
  breastfeeding: boolean;
  seriousAllergy: boolean;
  seriousAllergyDetails: string;
  vaccineOrEggAllergy: boolean;
  vaccineOrEggAllergyDetails: string;
  recentMedication: boolean;
  recentMedicationDetails: string;
  immunosuppressiveMedication: boolean;
  immunosuppressiveMedicationDetails: string;
  departureDate: string;
  additionalInformation: string;
  selectedPharmacyId?: number;
  selectedSlot?: string;
};

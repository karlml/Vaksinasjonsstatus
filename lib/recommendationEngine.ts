import { getCoverageForRecommendation, getPatientAge } from "@/lib/sysvakChecker";
import type {
  EngineConfig,
  Patient,
  RecommendationItem,
  RecommendationResult,
  VaccineCountry,
  VaccineMapperEntry,
  WizardPayload,
} from "@/lib/types";

const dedupeById = (items: RecommendationItem[]) =>
  Array.from(new Map(items.map((item) => [item.id + item.status, item])).values());

const toItem = (label: string, reason: string, status: RecommendationItem["status"]): RecommendationItem => ({
  id: label.split(" ")[0],
  label,
  reason,
  status,
});

const hasActivity = (payload: WizardPayload, activityKeys: string[]) =>
  payload.activities.some((activity) => activityKeys.includes(activity));

const isYellowFeverVaccine = (label: string) => label.toLowerCase().includes("gulfeber") || label.startsWith("G ");

export const buildRecommendations = ({
  payload,
  people,
  countries,
  mapper,
  config,
}: {
  payload: WizardPayload;
  people: Patient[];
  countries: Record<string, VaccineCountry>;
  mapper: VaccineMapperEntry[];
  config: EngineConfig;
}): RecommendationResult[] => {
  const selectedPeople = people.filter((person) =>
    [payload.applicantNin, ...payload.dependants].includes(person.nin)
  );

  const patientsToProcess: Patient[] =
    selectedPeople.length > 0
      ? selectedPeople
      : [
          {
            id: -1,
            nin: "",
            name: "Reisende",
            birthDate: "1990-01-01",
            familyGroupId: null,
            relationship: "self",
            vaccinations: [],
          },
        ];

  return patientsToProcess.map((person) => {
    const recommended: RecommendationItem[] = [];
    const consider: RecommendationItem[] = [];
    const protectedItems: RecommendationItem[] = [];
    const malaria = new Set<string>();
    const alerts = new Set<string>();
    const doctorReviewFlags = new Set<string>();

    for (const destination of payload.destinations) {
      const country = countries[destination.country];
      if (!country) continue;

      country.anbefalt_alle.forEach((label) => {
        if (!config.offers_yellow_fever && isYellowFeverVaccine(label)) return;
        recommended.push(toItem(label, `Basic protection recommended for ${destination.country}.`, "anbefales"));
      });

      if (
        destination.durationWeeks >= config.duration_thresholds.recommended_for_many_weeks ||
        payload.stayWithLocals ||
        payload.simpleConditions
      ) {
        country.anbefalt_mange.forEach((label) => {
          if (!config.offers_yellow_fever && isYellowFeverVaccine(label)) return;
          recommended.push(
            toItem(label, `Recommended for many travellers to ${destination.country}.`, "anbefales")
          );
        });
      } else {
        country.anbefalt_mange.forEach((label) => {
          if (!config.offers_yellow_fever && isYellowFeverVaccine(label)) return;
          consider.push(toItem(label, `Consider for shorter or simpler stays.`, "vurderes"));
        });
      }

      for (const label of country.individuell_risiko) {
        if (!config.offers_yellow_fever && isYellowFeverVaccine(label)) continue;

        const lowered = label.toLowerCase();

        if (lowered.includes("tyf")) {
          if (
            destination.durationWeeks > config.duration_thresholds.typhoid_weeks ||
            payload.stayWithLocals ||
            payload.simpleConditions ||
            hasActivity(payload, ["backpacking", "sailing"])
          ) {
            recommended.push(toItem(label, "Typhoid strengthened by longer stays or basic conditions.", "anbefales"));
          } else {
            consider.push(toItem(label, "Typhoid considered for shorter stays.", "vurderes"));
          }
          continue;
        }

        if (lowered.includes("rab")) {
          if (
            destination.durationWeeks > config.duration_thresholds.rabies_weeks ||
            hasActivity(payload, ["animal_contact", "humanitarian_work"])
          ) {
            recommended.push(toItem(label, "Rabies triggered by animal contact or longer stays.", "anbefales"));
          } else {
            consider.push(toItem(label, "Rabies considered for more limited risk.", "vurderes"));
          }
          continue;
        }

        if (lowered.includes("hep b")) {
          if (
            destination.durationWeeks > config.duration_thresholds.hep_b_weeks ||
            hasActivity(payload, ["healthcare_work", "humanitarian_work", "sexual_risk"])
          ) {
            recommended.push(toItem(label, "Hepatitis B strengthened by exposure and longer stays.", "anbefales"));
          } else {
            consider.push(toItem(label, "Hepatitis B considered based on individual risk.", "vurderes"));
          }
          continue;
        }

        if (lowered.includes("jap")) {
          if (
            destination.durationWeeks > config.duration_thresholds.japanese_encephalitis_weeks &&
            (payload.stayWithLocals || payload.simpleConditions || hasActivity(payload, ["backpacking"]))
          ) {
            recommended.push(toItem(label, "Japanese encephalitis triggered by longer stays in risk areas.", "anbefales"));
          } else {
            consider.push(toItem(label, "Japanese encephalitis considered for limited exposure.", "vurderes"));
          }
          continue;
        }

        if (lowered.includes("tbe")) {
          if (hasActivity(payload, ["forest_hiking"])) {
            recommended.push(toItem(label, "TBE strengthened by forests, fields and tick areas.", "anbefales"));
          } else {
            consider.push(toItem(label, "TBE considered if the trip is near urban areas.", "vurderes"));
          }
          continue;
        }

        if (lowered.includes("men ")) {
          if (hasActivity(payload, ["student_exchange", "festival"])) {
            recommended.push(toItem(label, "Meningococcal strengthened by close cohabitation and student life.", "anbefales"));
          } else {
            consider.push(toItem(label, "Meningococcal considered for general risk.", "vurderes"));
          }
          continue;
        }

        consider.push(toItem(label, "Vaccine considered based on individual risk.", "vurderes"));
      }

      if (country.malaria) {
        malaria.add(`${destination.country}: ${country.malaria}`);
      }

      country.spesielle_krav.forEach((requirement) => {
        alerts.add(`${destination.country}: ${requirement}`);
        if (
          requirement.toLowerCase().includes("polio") &&
          destination.durationWeeks > config.duration_thresholds.polio_exit_requirement_weeks
        ) {
          alerts.add(`${destination.country}: polio vaccination required at departure after longer stay.`);
        }
      });
    }

    if (payload.pregnant) doctorReviewFlags.add("pregnant");
    if (payload.breastfeeding) doctorReviewFlags.add("breastfeeding");
    if (payload.seriousAllergy) doctorReviewFlags.add("serious_allergy");
    if (payload.vaccineOrEggAllergy) doctorReviewFlags.add("vaccine_or_egg_allergy");
    if (payload.immunosuppressiveMedication || payload.immunodeficiency) doctorReviewFlags.add("immunosuppressed");
    if (payload.bleedingCondition) doctorReviewFlags.add("bleeding_condition");
    if (payload.feverOrInfection) doctorReviewFlags.add("fever_or_infection");
    if (payload.destinations.length > 2 || payload.destinations.some((destination) => countries[destination.country]?.malaria))
      doctorReviewFlags.add("complex_multi_destination");
    if (getPatientAge(person.birthDate) < 2) doctorReviewFlags.add("child_under_2");

    const mergedRecommendations = dedupeById(recommended);
    const mergedConsiderations = dedupeById(consider).filter(
      (item) => !mergedRecommendations.some((recommendedItem) => recommendedItem.id === item.id)
    );

    for (const item of [...mergedRecommendations, ...mergedConsiderations]) {
      const coverage = getCoverageForRecommendation(person, item.label, mapper);
      if (!coverage) continue;
      if (coverage.status === "protected") {
        protectedItems.push(coverage);
      } else if (coverage.status === "booster" || coverage.status === "missing") {
        const target = mergedRecommendations.find((entry) => entry.id === item.id) ? recommended : consider;
        target.push({
          ...coverage,
          reason: `${item.reason} ${coverage.reason}`,
          status: coverage.status,
        });
      }
    }

    return {
      patientNin: person.nin,
      patientName: person.name,
      destinations: payload.destinations,
      recommended: dedupeById(recommended).filter((item) => item.status !== "protected"),
      consider: dedupeById(consider).filter((item) => item.status !== "protected"),
      protected: dedupeById(protectedItems),
      malaria: Array.from(malaria),
      alerts: Array.from(alerts),
      doctorReviewFlags: Array.from(doctorReviewFlags),
    };
  });
};

export const summarizeResults = (results: RecommendationResult[]) => {
  const counts = results.reduce(
    (accumulator, result) => {
      accumulator.recommended += result.recommended.length;
      accumulator.consider += result.consider.length;
      accumulator.protected += result.protected.length;
      return accumulator;
    },
    { recommended: 0, consider: 0, protected: 0 }
  );

  return `${counts.recommended} vaccines recommended, ${counts.consider} considered and ${counts.protected} already covered.`;
};

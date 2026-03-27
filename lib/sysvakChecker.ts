import { getMapperMatch, summarizeCoverage } from "@/lib/vaccineMapper";
import type { Patient, RecommendationItem, VaccineMapperEntry } from "@/lib/types";

const yearsBetween = (from: string | Date, to: Date) => {
  const start = typeof from === "string" ? new Date(from) : from;
  return (to.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
};

export const getPatientAge = (birthDate: string) => {
  return Math.floor(yearsBetween(birthDate, new Date()));
};

export const getCoverageForRecommendation = (
  patient: Patient,
  label: string,
  mapper: VaccineMapperEntry[]
): RecommendationItem | null => {
  const match = getMapperMatch(label, mapper);
  if (!match) {
    return null;
  }

  const relevantShots = patient.vaccinations.filter(
    (record) =>
      match.sysvak_codes.includes(record.sysvakCode) ||
      match.preparates.some((preparate) => record.preparate.toLowerCase().includes(preparate.toLowerCase()))
  );

  if (relevantShots.length === 0) {
    return {
      id: match.id,
      label: match.display_name,
      reason: "No registered doses in the SYSVAK emulator.",
      status: "missing",
    };
  }

  const latest = relevantShots
    .map((record) => new Date(record.vaccinationDate))
    .sort((left, right) => right.getTime() - left.getTime())[0];
  const yearsSinceLatest = Math.floor(yearsBetween(latest, new Date()));
  const isCovered = summarizeCoverage(match, relevantShots.length, yearsSinceLatest);

  return {
    id: match.id,
    label: match.display_name,
    reason: isCovered
      ? `Covered via ${relevantShots.length} registered dose(s), last ${latest.toISOString().slice(0, 10)}.`
      : `Has ${relevantShots.length} dose(s), but needs update based on duration or dose count.`,
    status: isCovered ? "protected" : match.is_booster ? "booster" : "missing",
  };
};

import type { VaccineMapperEntry } from "@/lib/types";

export const getMapperMatch = (label: string, mapper: VaccineMapperEntry[]) => {
  const lowered = label.toLowerCase();
  return mapper.find(
    (entry) =>
      lowered.includes(entry.id.toLowerCase()) ||
      entry.aliases.some((alias) => lowered.includes(alias.toLowerCase()))
  );
};

export const summarizeCoverage = (entry: VaccineMapperEntry, doseCount: number, yearsSinceLatest: number | null) => {
  if (entry.coverage_rule === "minimum_dose_count") {
    return doseCount >= entry.required_doses;
  }

  if (entry.coverage_rule === "latest_within_duration") {
    return doseCount >= 1 && yearsSinceLatest !== null && yearsSinceLatest <= entry.duration_years;
  }

  return (
    doseCount >= entry.required_doses &&
    yearsSinceLatest !== null &&
    yearsSinceLatest <= entry.duration_years
  );
};

import { NextResponse } from "next/server";
import { buildRecommendations, summarizeResults } from "@/lib/recommendationEngine";
import { createConsultation, getCountries, getEngineConfig, getPatients, getVaccineMapper } from "@/lib/server/repositories";
import type { WizardPayload } from "@/lib/types";

export async function POST(request: Request) {
  const payload = (await request.json()) as WizardPayload;
  const [people, countries, mapper, config] = await Promise.all([
    getPatients(),
    getCountries(),
    getVaccineMapper(),
    getEngineConfig(),
  ]);

  const results = buildRecommendations({
    payload,
    people,
    countries,
    mapper,
    config,
  });

  const applicant = people.find((person) => person.nin === payload.applicantNin);
  const flaggedReasons = Array.from(new Set(results.flatMap((result) => result.doctorReviewFlags)));

  const consultation = await createConsultation({
    ...payload,
    patientName: applicant?.name ?? "Ukjent pasient",
    recommendations: {
      summary: summarizeResults(results),
      doctorReviewRequired: flaggedReasons.length > 0,
      details: results,
    },
    flaggedReasons,
  });

  return NextResponse.json({ results, consultation });
}

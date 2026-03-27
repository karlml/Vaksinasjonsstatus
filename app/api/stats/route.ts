import { NextResponse } from "next/server";
import { getActiveTheme, getConsultations, getCountries, getPatients } from "@/lib/server/repositories";

export async function GET() {
  const [theme, consultations, countries, patients] = await Promise.all([
    getActiveTheme(),
    getConsultations(),
    getCountries(),
    getPatients(),
  ]);

  return NextResponse.json({
    activeTheme: theme.name,
    countryCount: Object.keys(countries).length,
    patientCount: patients.length,
    reviewQueueCount: consultations.filter((item) => item.status === "doctor_review").length,
  });
}

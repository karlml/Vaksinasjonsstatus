import { NextResponse } from "next/server";
import { getPatients, savePatients } from "@/lib/server/repositories";
import type { Patient } from "@/lib/types";

export async function GET(request: Request) {
  const patients = await getPatients();
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toLowerCase();

  if (!query) {
    return NextResponse.json(patients);
  }

  return NextResponse.json(
    patients.filter(
      (patient) => patient.nin.includes(query) || patient.name.toLowerCase().includes(query)
    )
  );
}

export async function POST(request: Request) {
  const patient = (await request.json()) as Patient;
  const patients = await getPatients();
  const nextPatients = [...patients, patient];
  await savePatients(nextPatients);
  return NextResponse.json(patient);
}

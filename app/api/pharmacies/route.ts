import { NextResponse } from "next/server";
import { getPharmacies } from "@/lib/server/repositories";

export async function GET() {
  const pharmacies = await getPharmacies();
  return NextResponse.json(pharmacies);
}

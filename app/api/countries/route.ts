import { NextResponse } from "next/server";
import { deleteCountry, getCountries, updateCountry } from "@/lib/server/repositories";
import type { VaccineCountry } from "@/lib/types";

export async function GET() {
  const countries = await getCountries();
  return NextResponse.json(countries);
}

export async function PUT(request: Request) {
  const payload = (await request.json()) as { name: string; value: VaccineCountry };
  const updated = await updateCountry(payload.name, payload.value);
  return NextResponse.json(updated);
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");

  if (!name) {
    return NextResponse.json({ error: "Missing country name" }, { status: 400 });
  }

  await deleteCountry(name);
  return NextResponse.json({ ok: true });
}

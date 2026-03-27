import { NextResponse } from "next/server";
import { getEngineConfig, getVaccineMapper, saveEngineConfig, saveVaccineMapper } from "@/lib/server/repositories";
import type { EngineConfig, VaccineMapperEntry } from "@/lib/types";

export async function GET() {
  const [config, mapper] = await Promise.all([getEngineConfig(), getVaccineMapper()]);
  return NextResponse.json({ config, mapper });
}

export async function PUT(request: Request) {
  const payload = (await request.json()) as { config?: EngineConfig; mapper?: VaccineMapperEntry[] };
  if (payload.config) {
    await saveEngineConfig(payload.config);
  }
  if (payload.mapper) {
    await saveVaccineMapper(payload.mapper);
  }
  return NextResponse.json({ ok: true });
}

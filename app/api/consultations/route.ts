import { NextResponse } from "next/server";
import { getConsultations, saveConsultations } from "@/lib/server/repositories";

export async function GET() {
  const consultations = await getConsultations();
  return NextResponse.json(consultations);
}

export async function PATCH(request: Request) {
  const payload = (await request.json()) as { id: string; status: string };
  const consultations = await getConsultations();
  const nextConsultations = consultations.map((consultation) =>
    consultation.id === payload.id ? { ...consultation, status: payload.status as never } : consultation
  );
  await saveConsultations(nextConsultations);
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { getThemes, saveThemes } from "@/lib/server/repositories";
import type { VitusTheme } from "@/lib/types";

export async function GET() {
  const themes = await getThemes();
  return NextResponse.json(themes);
}

export async function PUT(request: Request) {
  const theme = (await request.json()) as VitusTheme;
  const themes = await getThemes();
  const nextThemes = themes.some((entry) => entry.id === theme.id)
    ? themes.map((entry) =>
        entry.id === theme.id ? theme : { ...entry, isActive: theme.isActive ? false : entry.isActive }
      )
    : [...themes.map((entry) => ({ ...entry, isActive: false })), { ...theme, isActive: true }];

  if (theme.isActive) {
    nextThemes.forEach((entry) => {
      entry.isActive = entry.id === theme.id;
    });
  }

  await saveThemes(nextThemes);
  return NextResponse.json(theme);
}

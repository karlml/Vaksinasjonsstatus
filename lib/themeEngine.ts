import type { VitusTheme } from "@/lib/types";

const cssVarName = (segments: string[]) =>
  `--vitus-${segments
    .join("-")
    .replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)
    .replace(/--+/g, "-")
    .toLowerCase()}`;

const pushRecord = (lines: string[], prefix: string[], record: Record<string, string | number>) => {
  for (const [key, value] of Object.entries(record)) {
    lines.push(`  ${cssVarName([...prefix, key])}: ${value};`);
  }
};

export const themeToCssVars = (theme: VitusTheme) => {
  const selector = `:root[data-theme="${theme.id}"], [data-theme="${theme.id}"], .theme-${theme.id}`;
  const lines = [selector + " {"];

  lines.push(`  --vitus-logo-svg: url("${theme.assets.logoSvg}");`);
  pushRecord(lines, ["color", "brand"], theme.colors.brand);
  pushRecord(lines, ["color"], theme.colors.neutral);
  pushRecord(lines, ["color", "semantic"], theme.colors.semantic);
  pushRecord(lines, ["font-family"], theme.typography.fontFamily);
  pushRecord(lines, ["font-weight"], theme.typography.fontWeight);
  pushRecord(lines, ["font-size"], theme.typography.fontSize);
  pushRecord(lines, ["line-height"], theme.typography.lineHeight);
  pushRecord(lines, ["space"], theme.spacing);
  pushRecord(lines, ["radius"], theme.radius);
  pushRecord(lines, ["shadow"], theme.shadows);

  lines.push(`  --vitus-button-height: ${theme.components.button.primary.minHeight};`);
  lines.push(`  --vitus-input-height: ${theme.components.input.height};`);
  lines.push(`  --vitus-search-height: ${theme.components.search.height};`);
  lines.push("}");

  lines.push("");
  lines.push(`${selector} {`);
  lines.push("  color: var(--vitus-color-text-primary);");
  lines.push("  background-color: var(--vitus-color-white);");
  lines.push("  font-family: var(--vitus-font-family-base);");
  lines.push("}");

  return lines.join("\n");
};

export const buildThemeCssFile = (theme: VitusTheme) => {
  const headingVars = Object.entries(theme.typography.headings).map(
    ([heading, values]) => `
[data-theme="${theme.id}"] ${heading},
.theme-${theme.id} ${heading} {
  font-size: ${values.fontSize};
  line-height: ${values.lineHeight};
  font-weight: ${values.fontWeight};
}`
  );

  return `${themeToCssVars(theme)}

${headingVars.join("\n")}
`;
};

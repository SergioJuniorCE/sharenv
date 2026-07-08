export type EnvEntry = { key: string; value: string };

export function parseEnvContent(content: string): EnvEntry[] {
  const entries: EnvEntry[] = [];

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const exportPrefix = trimmed.startsWith("export ") ? 7 : 0;
    const normalized = trimmed.slice(exportPrefix).trim();
    const eqIndex = normalized.indexOf("=");
    if (eqIndex === -1) {
      continue;
    }

    const key = normalized.slice(0, eqIndex).trim();
    if (!key) {
      continue;
    }

    let value = normalized.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    entries.push({ key, value });
  }

  return entries;
}

export function formatEnvContent(entries: EnvEntry[]): string {
  return entries
    .map(({ key, value }) => {
      const needsQuotes =
        value.includes("\n") || value.includes(" ") || value.includes("#") || value.includes("=");
      if (needsQuotes) {
        return `${key}="${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
      }
      return `${key}=${value}`;
    })
    .join("\n");
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

import data from "./currency-data.json";

const regions: Record<string, string> = data.region;
const zones: Record<string, string> = data.zones;
export const currencies = Array.from(new Set(Object.values(regions))).sort();

export function detectedCurrency(): string {
  try {
    const saved = localStorage.getItem("ilt_currency") ?? "";
    if (currencies.includes(saved)) return saved;
  } catch {}
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const region = zones[zone];
  if (regions[region]) return regions[region];
  for (const language of navigator.languages) {
    try {
      const region = new Intl.Locale(language).region;
      if (region && regions[region]) return regions[region];
    } catch {}
  }
  return "USD";
}

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 1,
});

const countryNames = new Intl.DisplayNames(["it"], { type: "region" });

const sourceLabels: Record<string, string> = {
  apolloduck: "Apollo Duck",
  bandofboats: "Band of Boats",
  boat24: "Boat24",
  boatnet: "BoatNet",
  boatsall: "Boatsall",
  mondialbroker: "Mondialbroker",
  navisnet: "Navisnet",
  rightboat: "Rightboat",
  todobarco: "TodoBarco",
  topboats: "TopBoats",
  xboat: "XBoat",
  yachtall: "Yachtall",
  yachtingaddress: "Yachting Address",
};

export function boatDisplayName(boat: { boat_identity?: string | null; boat_identity_family?: string | null; builder?: string | null; model?: string | null; model_family?: string | null }): string {
  return boat.boat_identity || boat.boat_identity_family || [boat.builder, boat.model || boat.model_family].filter(Boolean).join(" ") || "Barca in vendita";
}

export function formatPrice(price: { min?: number | null; max?: number | null; display?: string | null } | number | null | undefined): string {
  if (typeof price === "number") return euro.format(price);
  if (!price) return "Prezzo su richiesta";
  if (price.display) return price.display;
  if (price.min && price.max && price.min !== price.max) return `${euro.format(price.min)} - ${euro.format(price.max)}`;
  if (price.min) return euro.format(price.min);
  if (price.max) return euro.format(price.max);
  return "Prezzo su richiesta";
}

export function formatLength(length: number | null | undefined): string {
  if (!length) return "n/d";
  return `${decimal.format(length)} m`;
}

export function formatYear(year: number | null | undefined): string {
  return year ? String(year) : "n/d";
}

export function formatCountry(code: string | null | undefined): string {
  if (!code) return "n/d";
  if (code === "ZZ") return "Paese n/d";
  try {
    return countryNames.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

export function formatCountries(countries: string[] | null | undefined, max = 2): string {
  const clean = (countries ?? []).filter(Boolean);
  if (clean.length === 0) return "Paese n/d";
  const visible = clean.slice(0, max).map(formatCountry);
  const rest = clean.length - visible.length;
  return rest > 0 ? `${visible.join(", ")} +${rest}` : visible.join(", ");
}

export function formatSource(source: string | null | undefined): string {
  if (!source) return "Fonte";
  return sourceLabels[source.toLowerCase()] ?? source;
}

export function formatSources(sources: string[] | null | undefined): string {
  const clean = (sources ?? []).filter(Boolean);
  if (clean.length === 0) return "Fonte n/d";
  return clean.map(formatSource).join(", ");
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count.toLocaleString("it-IT")} ${count === 1 ? singular : plural}`;
}

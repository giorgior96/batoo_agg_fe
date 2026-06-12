"use client";

import Image from "next/image";
import { Banknote, CalendarClock, ChevronDown, LocateFixed, RotateCcw, RulerDimensionLine } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { formatCountry } from "@/lib/formatters";
import type { SearchFilterCount, SearchFiltersPayload } from "@/lib/types/api";
import { SelectMenu } from "@/components/search/SelectMenu";

type SearchFormProps = {
  defaultQuery?: string;
  filters?: SearchFiltersPayload | null;
  hiddenFields?: SearchHiddenField[];
  showEssentialFilters?: boolean;
  variant?: "hero" | "compact" | "results";
};

export type SearchHiddenField = {
  name: string;
  value: string | number;
};

type HomeFilterKey = "year" | "price" | "length" | "location";

type EssentialFilterValues = {
  year_min: string;
  year_max: string;
  price_min: string;
  price_max: string;
  length_min: string;
  length_max: string;
  country: string;
};

const emptyEssentialValues: EssentialFilterValues = {
  year_min: "",
  year_max: "",
  price_min: "",
  price_max: "",
  length_min: "",
  length_max: "",
  country: "",
};

export function SearchForm({ defaultQuery = "", filters = null, hiddenFields = [], showEssentialFilters = false, variant = "hero" }: SearchFormProps) {
  return (
    <form id="search-form" className={`search-form search-form--${variant}`} action="/search" method="get" autoComplete="off" role="search" onSubmit={handleSearchSubmit}>
      <div className="search-form__line">
        <label className="sr-only" htmlFor="query">
          Cerca una barca
        </label>
        <input id="query" name="q" type="search" defaultValue={defaultQuery} enterKeyHint="search" spellCheck="true" placeholder="Pardo 43" />
        {hiddenFields.map((field, index) => (
          <input key={`${field.name}-${index}`} type="hidden" name={field.name} value={String(field.value)} />
        ))}
        <button type="submit" aria-label="Cerca">
          <Image className="search-form__mark" src="/icons/batoo-infinity-mark.png" alt="" width={28} height={28} aria-hidden="true" />
        </button>
      </div>
      {showEssentialFilters ? <EssentialHomeFilters filters={filters} /> : null}
    </form>
  );
}

function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
  const form = event.currentTarget;
  const params = new URLSearchParams();

  for (const [key, value] of new FormData(form).entries()) {
    const normalized = String(value).trim();
    if (normalized) params.append(key, normalized);
  }

  event.preventDefault();
  const serialized = params.toString();
  window.location.assign(serialized ? `${form.action}?${serialized}` : form.action);
}

function EssentialHomeFilters({ filters }: { filters: SearchFiltersPayload | null }) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [openKey, setOpenKey] = useState<HomeFilterKey | null>(null);
  const [values, setValues] = useState<EssentialFilterValues>(emptyEssentialValues);
  const countries = uniqueCounts(filters?.countries ?? []);

  useEffect(() => {
    if (!openKey) return;
    const activeKey = openKey;

    const panel = rootRef.current?.querySelector<HTMLElement>(`[data-home-filter-panel="${activeKey}"]`);
    const firstField = panel?.querySelector<HTMLElement>("input, button");
    firstField?.focus({ preventScroll: true });

    function closeOnOutsidePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpenKey(null);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenKey(null);
      rootRef.current?.querySelector<HTMLButtonElement>(`[data-home-filter-trigger="${activeKey}"]`)?.focus({ preventScroll: true });
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openKey]);

  const updateValue = (key: keyof EssentialFilterValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const panelId = (key: HomeFilterKey) => `${id}-${key}-panel`;
  const countryOptions = [
    { value: "", label: "Tutte" },
    ...countries.slice(0, 18).map((country) => ({
      value: country.value,
      label: formatCountry(country.value),
    })),
  ];

  return (
    <div className="home-filter-strip" ref={rootRef} aria-label="Filtri rapidi">
      <HomeFilterBox
        filterKey="year"
        icon={<CalendarClock size={18} strokeWidth={1.9} aria-hidden="true" />}
        label="Anno"
        panelId={panelId("year")}
        summary={rangeSummary(values.year_min, values.year_max, "Qualsiasi anno")}
        openKey={openKey}
        setOpenKey={setOpenKey}
      >
        <div className="home-filter-panel__grid">
          <label>
            <span>Da</span>
            <input name="year_min" type="number" inputMode="numeric" min={yearMin(filters)} max={yearMax(filters)} step="1" value={values.year_min} onChange={(event) => updateValue("year_min", event.target.value)} placeholder={yearPlaceholder("Anno", filters?.year?.min)} />
          </label>
          <label>
            <span>A</span>
            <input name="year_max" type="number" inputMode="numeric" min={yearMin(filters)} max={yearMax(filters)} step="1" value={values.year_max} onChange={(event) => updateValue("year_max", event.target.value)} placeholder={yearPlaceholder("Anno", filters?.year?.max)} />
          </label>
        </div>
      </HomeFilterBox>

      <HomeFilterBox
        filterKey="price"
        icon={<Banknote size={18} strokeWidth={1.9} aria-hidden="true" />}
        label="Prezzo"
        panelId={panelId("price")}
        summary={priceSummary(values.price_min, values.price_max)}
        openKey={openKey}
        setOpenKey={setOpenKey}
      >
        <div className="home-filter-panel__grid">
          <label>
            <span>Min</span>
            <input name="price_min" type="number" inputMode="numeric" min="0" step="10000" value={values.price_min} onChange={(event) => updateValue("price_min", event.target.value)} placeholder={pricePlaceholder("Da", filters?.price?.min)} />
          </label>
          <label>
            <span>Max</span>
            <input name="price_max" type="number" inputMode="numeric" min="0" step="10000" value={values.price_max} onChange={(event) => updateValue("price_max", event.target.value)} placeholder={pricePlaceholder("A", filters?.price?.max)} />
          </label>
        </div>
      </HomeFilterBox>

      <HomeFilterBox
        filterKey="length"
        icon={<RulerDimensionLine size={18} strokeWidth={1.9} aria-hidden="true" />}
        label="Lunghezza"
        panelId={panelId("length")}
        summary={lengthSummary(values.length_min, values.length_max)}
        openKey={openKey}
        setOpenKey={setOpenKey}
      >
        <div className="home-filter-panel__grid">
          <label>
            <span>Min</span>
            <input name="length_min" type="number" inputMode="decimal" min="0" step="0.1" value={values.length_min} onChange={(event) => updateValue("length_min", event.target.value)} placeholder={lengthPlaceholder("Da", filters?.length_m?.min)} />
          </label>
          <label>
            <span>Max</span>
            <input name="length_max" type="number" inputMode="decimal" min="0" step="0.1" value={values.length_max} onChange={(event) => updateValue("length_max", event.target.value)} placeholder={lengthPlaceholder("A", filters?.length_m?.max)} />
          </label>
        </div>
      </HomeFilterBox>

      <HomeFilterBox
        filterKey="location"
        icon={<LocateFixed size={18} strokeWidth={1.9} aria-hidden="true" />}
        label="Location"
        panelId={panelId("location")}
        summary={values.country ? formatCountry(values.country) : "Tutte le aree"}
        openKey={openKey}
        setOpenKey={setOpenKey}
      >
        <div className="home-filter-panel__field">
          <span id={`${id}-country-label`}>Paese</span>
          <SelectMenu id={`${id}-country`} name="country" value={values.country} placeholder="Tutte" options={countryOptions} ariaLabelledBy={`${id}-country-label`} onValueChange={(nextValue) => updateValue("country", nextValue)} />
        </div>
      </HomeFilterBox>

      <button
        className="home-filter-reset"
        type="button"
        aria-label="Reset filtri"
        title="Reset filtri"
        onClick={() => {
          setValues(emptyEssentialValues);
          setOpenKey(null);
        }}
      >
        <RotateCcw size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

function HomeFilterBox({
  children,
  filterKey,
  icon,
  label,
  openKey,
  panelId,
  setOpenKey,
  summary,
}: {
  children: ReactNode;
  filterKey: HomeFilterKey;
  icon: ReactNode;
  label: string;
  openKey: HomeFilterKey | null;
  panelId: string;
  setOpenKey: (key: HomeFilterKey | null) => void;
  summary: string;
}) {
  const isOpen = openKey === filterKey;

  return (
    <div className={`home-filter-box${isOpen ? " is-open" : ""}`}>
      <button
        className="home-filter-trigger"
        data-home-filter-trigger={filterKey}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setOpenKey(isOpen ? null : filterKey)}
      >
        <span className="home-filter-trigger__icon">{icon}</span>
        <span className="home-filter-trigger__copy">
          <span>{label}</span>
          <strong>{summary}</strong>
        </span>
        <ChevronDown className="home-filter-trigger__chevron" size={16} aria-hidden="true" />
      </button>
      <div id={panelId} className="home-filter-panel" data-home-filter-panel={filterKey} role="group" aria-label={`Filtro ${label}`} hidden={!isOpen}>
        {children}
      </div>
    </div>
  );
}

function uniqueCounts(items: SearchFilterCount[]): SearchFilterCount[] {
  const byKey = new Map<string, SearchFilterCount>();

  for (const item of items) {
    const key = item.value.trim().toLocaleUpperCase("it-IT");
    const existing = byKey.get(key);
    if (existing) {
      existing.count += item.count;
    } else {
      byKey.set(key, { ...item, value: key });
    }
  }

  return Array.from(byKey.values());
}

function yearMin(filters: SearchFiltersPayload | null): number {
  const value = filters?.year?.min;
  return value && value >= 1900 ? value : 1900;
}

function yearMax(filters: SearchFiltersPayload | null): number | undefined {
  const value = filters?.year?.max;
  const nextYear = new Date().getFullYear() + 1;
  return value && value >= 1900 && value <= nextYear ? value : undefined;
}

function rangeSummary(min: string, max: string, fallback: string): string {
  if (min && max) return `${min} - ${max}`;
  if (min) return `Da ${min}`;
  if (max) return `A ${max}`;
  return fallback;
}

function priceSummary(min: string, max: string): string {
  if (min && max) return `${compactNumber(Number(min))} - ${compactNumber(Number(max))} EUR`;
  if (min) return `Da ${compactNumber(Number(min))} EUR`;
  if (max) return `A ${compactNumber(Number(max))} EUR`;
  return "Qualsiasi prezzo";
}

function lengthSummary(min: string, max: string): string {
  if (min && max) return `${min} - ${max} m`;
  if (min) return `Da ${min} m`;
  if (max) return `A ${max} m`;
  return "Qualsiasi misura";
}

function yearPlaceholder(prefix: string, value: number | null | undefined): string {
  const nextYear = new Date().getFullYear() + 1;
  if (value == null || value < 1900 || value > nextYear) return prefix;
  return String(Math.round(value));
}

function pricePlaceholder(prefix: string, value: number | null | undefined): string {
  if (value == null || value < 1000 || value > 100_000_000) return prefix;
  return `${prefix} ${compactNumber(value)} EUR`;
}

function lengthPlaceholder(prefix: string, value: number | null | undefined): string {
  if (value == null || value < 1 || value > 500) return prefix;
  const formatted = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 }).format(value);
  return `${prefix} ${formatted} m`;
}

function compactNumber(value: number): string {
  return new Intl.NumberFormat("it-IT", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

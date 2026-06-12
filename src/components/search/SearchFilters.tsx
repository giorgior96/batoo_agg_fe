"use client";

import { Banknote, CalendarClock, Funnel, LocateFixed, RefreshCcw, RotateCcw, RulerDimensionLine, X } from "lucide-react";
import Link from "next/link";
import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchPath } from "@/lib/api/search";
import { formatCountry } from "@/lib/formatters";
import type { SearchFilterCount, SearchFiltersPayload, SearchQuery } from "@/lib/types/api";
import { SelectMenu } from "@/components/search/SelectMenu";

type SearchFiltersProps = {
  query: SearchQuery;
  filters: SearchFiltersPayload | null;
};

export function SearchFilters({ query, filters }: SearchFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeCount = useMemo(() => activeFilterCount(query), [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !mobileOpen) return;
    if (!dialog.open) dialog.showModal();
    const firstField = dialog.querySelector<HTMLElement>("input:not([type='hidden']), button, a");
    firstField?.focus({ preventScroll: true });
  }, [mobileOpen]);

  const form = (idPrefix: string) => <FilterForm idPrefix={idPrefix} query={query} filters={filters} />;

  return (
    <>
      <button className="mobile-filter-button" type="button" onClick={() => setMobileOpen(true)}>
        <Funnel size={18} strokeWidth={1.9} aria-hidden="true" />
        <span>Filtri</span>
        {activeCount ? <strong>{activeCount}</strong> : null}
      </button>

      <aside className="search-filter-rail" aria-label="Filtri ricerca">
        {form("desktop")}
      </aside>

      {mobileOpen ? (
        <dialog
          ref={dialogRef}
          className="search-filter-dialog"
          aria-labelledby="mobile-filter-title"
          onCancel={() => setMobileOpen(false)}
          onClose={() => setMobileOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="search-filter-dialog__panel">
            <div className="search-filter-dialog__head">
              <h2 id="mobile-filter-title">Filtri</h2>
              <button type="button" aria-label="Chiudi filtri" onClick={() => dialogRef.current?.close()}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            {form("mobile")}
          </div>
        </dialog>
      ) : null}
    </>
  );
}

function FilterForm({ idPrefix, query, filters }: SearchFiltersProps & { idPrefix: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const selectedCountries = valueList(query.country).map((item) => normalizedFilterKey(item, "upper"));
  const resetHref = searchPath(query.q ? { q: query.q } : {});
  const countries = uniqueCounts(filters?.countries ?? [], "upper");
  const countryOptions = [
    { value: "", label: "Tutte" },
    ...countries.slice(0, 18).map((item) => ({
      value: item.value,
      label: formatCountry(item.value),
    })),
  ];
  const submitAfterSelect = () => {
    window.setTimeout(() => formRef.current?.requestSubmit(), 0);
  };

  return (
    <form ref={formRef} className="search-filter-form" action="/search" method="get" onChange={handleFilterChange} onKeyDown={handleFilterKeyDown} onSubmit={handleFilterSubmit}>
      <input type="hidden" name="q" value={stringValue(query.q)} />
      {query.sort && query.sort !== "relevance" ? <input type="hidden" name="sort" value={query.sort} /> : null}
      <div className="search-filter-form__title">
        <Funnel size={17} strokeWidth={1.9} aria-hidden="true" />
        <span>Filtri ricerca</span>
      </div>
      <div className="search-filter-actions search-filter-actions--top">
        <Link href={resetHref}>
          <RotateCcw size={16} aria-hidden="true" />
          Reset
        </Link>
        <button type="submit">
          <RefreshCcw size={16} aria-hidden="true" />
          Aggiorna
        </button>
      </div>

      <section className="filter-section" aria-labelledby={`${idPrefix}-primary-filters`}>
        <div className="filter-section__head">
          <span id={`${idPrefix}-primary-filters`}>Filtri principali</span>
          <small>Decisione rapida</small>
        </div>

        <div className="filter-grid">
          <label className="filter-field" htmlFor={`${idPrefix}-price-min`}>
            <span>
              <Banknote size={14} strokeWidth={1.9} aria-hidden="true" />
              Prezzo min
            </span>
            <input id={`${idPrefix}-price-min`} name="price_min" type="number" min="0" step="10000" inputMode="numeric" defaultValue={stringValue(query.price_min)} placeholder={pricePlaceholder(filters?.price?.min)} />
          </label>
          <label className="filter-field" htmlFor={`${idPrefix}-price-max`}>
            <span>
              <Banknote size={14} strokeWidth={1.9} aria-hidden="true" />
              Prezzo max
            </span>
            <input id={`${idPrefix}-price-max`} name="price_max" type="number" min="0" step="10000" inputMode="numeric" defaultValue={stringValue(query.price_max)} placeholder={pricePlaceholder(filters?.price?.max)} />
          </label>
        </div>

        <div className="filter-grid">
          <label className="filter-field" htmlFor={`${idPrefix}-length-min`}>
            <span>
              <RulerDimensionLine size={14} strokeWidth={1.9} aria-hidden="true" />
              Lunghezza min
            </span>
            <input id={`${idPrefix}-length-min`} name="length_min" type="number" min="0" step="0.1" inputMode="decimal" defaultValue={stringValue(query.length_min)} placeholder={lengthPlaceholder(filters?.length_m?.min)} />
          </label>
          <label className="filter-field" htmlFor={`${idPrefix}-length-max`}>
            <span>
              <RulerDimensionLine size={14} strokeWidth={1.9} aria-hidden="true" />
              Lunghezza max
            </span>
            <input id={`${idPrefix}-length-max`} name="length_max" type="number" min="0" step="0.1" inputMode="decimal" defaultValue={stringValue(query.length_max)} placeholder={lengthPlaceholder(filters?.length_m?.max)} />
          </label>
        </div>

        <div className="filter-grid">
          <label className="filter-field" htmlFor={`${idPrefix}-year-min`}>
            <span>
              <CalendarClock size={14} strokeWidth={1.9} aria-hidden="true" />
              Anno da
            </span>
            <input id={`${idPrefix}-year-min`} name="year_min" type="number" min="1900" step="1" inputMode="numeric" defaultValue={stringValue(query.year_min)} placeholder={yearPlaceholder(filters?.year?.min)} />
          </label>
          <label className="filter-field" htmlFor={`${idPrefix}-year-max`}>
            <span>
              <CalendarClock size={14} strokeWidth={1.9} aria-hidden="true" />
              Anno a
            </span>
            <input id={`${idPrefix}-year-max`} name="year_max" type="number" min="1900" step="1" inputMode="numeric" defaultValue={stringValue(query.year_max)} placeholder={yearPlaceholder(filters?.year?.max)} />
          </label>
        </div>

        <div className="filter-field">
          <span id={`${idPrefix}-country-label`}>
            <LocateFixed size={14} strokeWidth={1.9} aria-hidden="true" />
            Location
          </span>
          <SelectMenu id={`${idPrefix}-country`} name="country" defaultValue={selectedCountries[0] ?? ""} placeholder="Tutte" options={countryOptions} ariaLabelledBy={`${idPrefix}-country-label`} onValueChange={submitAfterSelect} />
        </div>
      </section>
    </form>
  );
}

function handleFilterChange(event: ChangeEvent<HTMLFormElement>) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
  if (target instanceof HTMLInputElement && target.type !== "checkbox") return;
  event.currentTarget.requestSubmit();
}

function handleFilterKeyDown(event: KeyboardEvent<HTMLFormElement>) {
  const target = event.target;
  if (event.key !== "Enter" || !(target instanceof HTMLInputElement)) return;
  event.preventDefault();
  event.currentTarget.requestSubmit();
}

function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
  const form = event.currentTarget;
  const params = new URLSearchParams();

  for (const [key, value] of new FormData(form).entries()) {
    const normalized = String(value).trim();
    if (!normalized || key === "page") continue;
    params.append(key, normalized);
  }

  event.preventDefault();
  const serialized = params.toString();
  window.location.assign(serialized ? `${form.action}?${serialized}` : form.action);
}

function activeFilterCount(query: SearchQuery): number {
  return [
    query.year_min,
    query.year_max,
    query.price_min,
    query.price_max,
    query.length_min,
    query.length_max,
    ...valueList(query.country),
  ].filter(Boolean).length;
}

function uniqueCounts(items: SearchFilterCount[], normalization: "lower" | "upper" = "lower"): SearchFilterCount[] {
  const byKey = new Map<string, SearchFilterCount>();

  for (const item of items) {
    const key = normalizedFilterKey(item.value, normalization);
    const existing = byKey.get(key);
    if (existing) {
      existing.count += item.count;
    } else {
      byKey.set(key, { ...item, value: key });
    }
  }

  return Array.from(byKey.values());
}

function normalizedFilterKey(value: string, normalization: "lower" | "upper" = "lower"): string {
  const trimmed = value.trim();
  return normalization === "upper" ? trimmed.toLocaleUpperCase("it-IT") : trimmed.toLocaleLowerCase("it-IT");
}

function valueList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value.filter(Boolean) : [value].filter(Boolean);
}

function stringValue(value: string | number | undefined): string {
  return value === undefined ? "" : String(value);
}

function yearPlaceholder(value: number | null | undefined): string {
  const nextYear = new Date().getFullYear() + 1;
  if (value == null || value < 1900 || value > nextYear) return "";
  return String(Math.round(value));
}

function pricePlaceholder(value: number | null | undefined): string {
  if (value == null || value < 1000 || value > 100_000_000) return "";
  return new Intl.NumberFormat("it-IT", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function lengthPlaceholder(value: number | null | undefined): string {
  if (value == null || value < 1 || value > 500) return "";
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 }).format(value);
}

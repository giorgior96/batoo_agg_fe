import type { Metadata } from "next";
import { BoatResultCard } from "@/components/search/BoatResultCard";
import { BrandLockup } from "@/components/search/BrandLockup";
import type { SearchHiddenField } from "@/components/search/SearchForm";
import { SearchForm } from "@/components/search/SearchForm";
import { SearchFilters } from "@/components/search/SearchFilters";
import { SearchPager } from "@/components/search/SearchPager";
import { SearchSortControl } from "@/components/search/SearchSortControl";
import { getSearchFilters } from "@/lib/api/filters";
import { searchBoats } from "@/lib/api/search";
import type { SearchQuery, SearchSort } from "@/lib/types/api";

type SearchPageParams = Record<string, string | string[] | undefined>;

type SearchPageProps = {
  searchParams: Promise<SearchPageParams>;
};

export const metadata: Metadata = {
  title: "Risultati ricerca",
  description: "Risultati di ricerca barche dal database Batoo.",
};

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const rawParams = await searchParams;
  const query = toSearchQuery(rawParams);
  const searchTerm = query.q?.toString().trim() ?? "";
  const hasCriteria = hasSearchCriteria(query);

  const [searchEnvelope, filtersEnvelope] = await Promise.all([
    hasCriteria ? searchBoats(query).catch((error: Error) => ({ error })) : Promise.resolve(null),
    getSearchFilters().catch(() => null),
  ]);

  return (
    <main className="search-results-page">
      <header className="search-results-header">
        <BrandLockup />
      </header>

      <div className="search-results-search">
        <SearchForm defaultQuery={searchTerm} hiddenFields={hiddenFieldsFromQuery(query, ["q", "page"])} variant="results" />
      </div>

      <section className="search-results-layout" aria-label="Ricerca barche">
        <SearchFilters query={query} filters={filtersEnvelope?.data ?? null} />
        <div className="results-shell" aria-label="Risultati ricerca">
          {!searchEnvelope ? <EmptySearch /> : "data" in searchEnvelope ? <ResultsList query={query} searchTerm={searchTerm} envelope={searchEnvelope} /> : <SearchError error={searchEnvelope.error} />}
        </div>
      </section>
    </main>
  );
}

function ResultsList({ query, searchTerm, envelope }: { query: SearchQuery; searchTerm: string; envelope: Awaited<ReturnType<typeof searchBoats>> }) {
  return (
    <>
      <div className="results-topbar">
        <div className="results-heading">
          <p>Risultati</p>
          <h1>{envelope.meta.total.toLocaleString("it-IT")} barche</h1>
          <span>{searchTerm ? `per ${searchTerm}` : "con i filtri selezionati"}</span>
        </div>
        <SearchSortControl currentSort={query.sort ?? "relevance"} hiddenFields={hiddenFieldsFromQuery(query, ["sort", "page"])} />
      </div>

      {envelope.meta.fallback ? <p className="results-note">Ricerca in fallback PostgreSQL: Elasticsearch non ha risposto in tempo.</p> : null}

      {envelope.data.length > 0 ? (
        <div className="results-grid">
          {envelope.data.map((boat) => (
            <BoatResultCard key={boat.boat_uid} boat={boat} />
          ))}
        </div>
      ) : (
        <div className="results-empty">
          <h2>Nessuna barca trovata</h2>
          <p>Prova con una ricerca piu ampia, per esempio Pardo 43 o Axopar 37.</p>
        </div>
      )}

      {envelope.meta.total_pages > 1 ? <SearchPager meta={envelope.meta} current={query} /> : null}
    </>
  );
}

function EmptySearch() {
  return (
    <div className="results-empty">
      <h1>Cerca una barca</h1>
      <p>Inserisci una ricerca breve, per esempio Pardo 43 o Axopar 37.</p>
    </div>
  );
}

function SearchError({ error }: { error: Error }) {
  return (
    <div className="results-empty" role="alert">
      <h1>Backend non disponibile</h1>
      <p>{error.message}</p>
    </div>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function all(value: string | string[] | undefined): string[] | undefined {
  const items = (Array.isArray(value) ? value : value ? [value] : []).map((item) => item.trim()).filter(Boolean);
  return items.length ? items : undefined;
}

function toSearchQuery(params: SearchPageParams): SearchQuery {
  const sort = safeSort(first(params.sort));
  return {
    q: first(params.q)?.trim(),
    year_min: first(params.year_min),
    year_max: first(params.year_max),
    price_min: first(params.price_min),
    price_max: first(params.price_max),
    length_min: first(params.length_min),
    length_max: first(params.length_max),
    country: all(params.country),
    page: first(params.page),
    per_page: first(params.per_page) ?? 24,
    sort,
  };
}

function safeSort(value: string | undefined): SearchSort {
  const allowed: SearchSort[] = ["relevance", "price_asc", "price_desc", "year_desc", "year_asc", "length_asc", "length_desc"];
  return allowed.includes(value as SearchSort) ? (value as SearchSort) : "relevance";
}

function hasSearchCriteria(query: SearchQuery): boolean {
  return Boolean(
    query.q
      || query.year_min
      || query.year_max
      || query.price_min
      || query.price_max
      || query.length_min
      || query.length_max
      || (Array.isArray(query.country) ? query.country.length : query.country)
  );
}

function hiddenFieldsFromQuery(query: SearchQuery, omit: Array<keyof SearchQuery>): SearchHiddenField[] {
  const omitted = new Set<keyof SearchQuery>(omit);
  const fields: SearchHiddenField[] = [];

  for (const [key, value] of Object.entries(query) as Array<[keyof SearchQuery, SearchQuery[keyof SearchQuery]]>) {
    if (omitted.has(key) || value === undefined || value === null || value === "") continue;
    if (key === "builder" || key === "model" || key === "source") continue;
    if (key === "sort" && value === "relevance") continue;
    if (key === "per_page" && String(value) === "24") continue;
    if (Array.isArray(value)) {
      value.filter(Boolean).forEach((item) => fields.push({ name: key, value: item }));
      continue;
    }
    fields.push({ name: key, value });
  }

  return fields;
}

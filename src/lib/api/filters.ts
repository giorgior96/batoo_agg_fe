import { apiFetch } from "@/lib/api/client";
import type { SearchFiltersMeta, SearchFiltersPayload } from "@/lib/types/api";

export async function getSearchFilters() {
  return apiFetch<SearchFiltersPayload, SearchFiltersMeta>("/api/v1/filters", {
    next: { revalidate: 600 },
  });
}

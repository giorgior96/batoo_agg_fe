import { apiFetch, apiUrl } from "@/lib/api/client";
import type { ApiEnvelope, SearchMeta, SearchQuery, SearchResultBoat } from "@/lib/types/api";

export function searchParamsFromQuery(query: SearchQuery): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      value.filter(Boolean).forEach((item) => params.append(key, String(item)));
      return;
    }
    params.set(key, String(value));
  });
  return params;
}

export function searchPath(query: SearchQuery): string {
  const params = searchParamsFromQuery(query);
  const serialized = params.toString();
  return serialized ? `/search?${serialized}` : "/search";
}

export async function searchBoats(query: SearchQuery): Promise<ApiEnvelope<SearchResultBoat[], SearchMeta>> {
  const params = searchParamsFromQuery(query);
  const path = `/api/v1/search${params.toString() ? `?${params.toString()}` : ""}`;
  return apiFetch<SearchResultBoat[], SearchMeta>(path, { cache: "no-store" });
}

export function searchApiUrl(query: SearchQuery): string {
  const params = searchParamsFromQuery(query);
  return apiUrl("/api/v1/search", params);
}

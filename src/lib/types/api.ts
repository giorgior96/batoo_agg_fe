export type ApiEnvelope<T, M = Record<string, unknown>> = {
  data: T;
  meta: M;
};

export type ApiErrorEnvelope = {
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
};

export type PricePayload = {
  min: number | null;
  max: number | null;
  display: string | null;
};

export type SearchResultBoat = {
  boat_uid: string;
  entity_type: "cluster" | "singleton" | string;
  builder: string | null;
  model: string | null;
  model_family: string | null;
  boat_identity: string | null;
  boat_identity_family: string | null;
  year: number | null;
  length_m: number | null;
  price: PricePayload;
  countries: string[];
  main_image_url: string | null;
  sources: string[];
  listing_count: number;
  source_count: number;
  has_multiple_sources: boolean;
  dedup_confidence: string | null;
  review_status: string | null;
  url: string;
};

export type SearchFilterCount = {
  value: string;
  count: number;
};

export type SearchBuilderFilter = {
  builder_key: string;
  builder: string;
  count: number;
};

export type SearchRangeFilter = {
  min: number | null;
  max: number | null;
};

export type SearchFiltersPayload = {
  builders: SearchBuilderFilter[];
  countries: SearchFilterCount[];
  sources: SearchFilterCount[];
  price: SearchRangeFilter;
  year: SearchRangeFilter;
  length_m: SearchRangeFilter;
};

export type SearchFiltersMeta = {
  generated_at: string;
  active_boats: number;
};

export type BoatListing = {
  listing_uid: string;
  source: string | null;
  source_id: string | null;
  url: string | null;
  builder: string | null;
  model: string | null;
  model_family: string | null;
  model_variant: string | null;
  year: number | null;
  length_m: number | null;
  price: number | null;
  price_status: string | null;
  country: string | null;
  raw_country: string | null;
  location: string | null;
  broker: string | null;
  seller_type: string | null;
  title: string | null;
  image_url: string | null;
  is_representative: boolean | null;
  member_score: number | null;
};

export type BoatListingsMeta = {
  boat_uid: string;
  listing_count: number;
};

export type SearchMeta = {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  sort: SearchSort;
  query: string | null;
  filters_applied: Record<string, unknown>;
  took_ms: number | null;
  fallback: boolean;
};

export type SearchSort =
  | "relevance"
  | "price_asc"
  | "price_desc"
  | "year_desc"
  | "year_asc"
  | "length_asc"
  | "length_desc";

export type SearchQuery = {
  q?: string;
  builder?: string;
  model?: string;
  year_min?: string | number;
  year_max?: string | number;
  price_min?: string | number;
  price_max?: string | number;
  length_min?: string | number;
  length_max?: string | number;
  country?: string | string[];
  source?: string | string[];
  sort?: SearchSort;
  page?: string | number;
  per_page?: string | number;
};

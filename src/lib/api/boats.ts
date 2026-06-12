import { apiFetch, apiUrl } from "@/lib/api/client";
import type { BoatListing, BoatListingsMeta } from "@/lib/types/api";

export function boatListingsApiPath(boatUid: string): string {
  return `/api/v1/boats/${encodeURIComponent(boatUid)}/listings`;
}

export function boatListingsApiUrl(boatUid: string): string {
  return apiUrl(boatListingsApiPath(boatUid));
}

export function boatListingsClientPath(boatUid: string): string {
  return `/api/boats/${encodeURIComponent(boatUid)}/listings`;
}

export async function getBoatListings(boatUid: string) {
  return apiFetch<BoatListing[], BoatListingsMeta>(boatListingsApiPath(boatUid), { cache: "no-store" });
}

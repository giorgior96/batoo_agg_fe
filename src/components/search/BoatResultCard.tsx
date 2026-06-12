"use client";

import { BoatImage } from "@/components/boats/BoatImage";
import { boatListingsClientPath } from "@/lib/api/boats";
import { boatDisplayName, formatCountry, formatLength, formatPrice, formatSource, formatYear, pluralize } from "@/lib/formatters";
import type { ApiEnvelope, BoatListing, BoatListingsMeta, SearchResultBoat } from "@/lib/types/api";
import { Banknote, CalendarClock, Layers2, LoaderCircle, LocateFixed, RulerDimensionLine, SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export function BoatResultCard({ boat }: { boat: SearchResultBoat }) {
  const name = boatDisplayName(boat);
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [listings, setListings] = useState<BoatListing[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !pickerOpen) return;
    if (!dialog.open) dialog.showModal();
    const firstLink = dialog.querySelector<HTMLElement>("a, button");
    firstLink?.focus({ preventScroll: true });
  }, [pickerOpen]);

  async function handleOpen() {
    setError(null);
    setIsLoading(true);
    try {
      const response = await fetch(boatListingsClientPath(boat.boat_uid), { headers: { Accept: "application/json" } });
      const payload = (await response.json()) as ApiEnvelope<BoatListing[], BoatListingsMeta> | null;
      if (!response.ok || !payload || !("data" in payload)) throw new Error("Listing non disponibili");
      const externalListings = uniqueListingsWithUrls(payload.data);
      if (externalListings.length === 1) {
        openPortal(externalListings[0].url);
        return;
      }
      if (externalListings.length > 1) {
        setListings(externalListings);
        setPickerOpen(true);
        return;
      }
      throw new Error("Nessun link portale disponibile");
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : "Non riesco ad aprire il portale");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <article className="result-card" aria-busy={isLoading} aria-labelledby={titleId}>
        <button className="result-card__hitarea" type="button" onClick={handleOpen} aria-label={`Apri ${name} sul portale originale`} />
        <div className="result-card__media">
          <BoatImage src={boat.main_image_url} alt={name} />
          {isLoading ? (
            <span className="result-card__loading">
              <LoaderCircle size={15} aria-hidden="true" />
              Apro
            </span>
          ) : null}
        </div>
        <div className="result-card__body">
          <h2 id={titleId}>{name}</h2>
          <strong className="result-card__price">
            <Banknote size={17} strokeWidth={1.9} aria-hidden="true" />
            {formatPrice(boat.price)}
          </strong>
          <dl>
            <div>
              <dt className="sr-only">Anno</dt>
              <dd>
                <CalendarClock size={13} strokeWidth={1.9} aria-hidden="true" />
                {formatYear(boat.year)}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Lunghezza</dt>
              <dd>
                <RulerDimensionLine size={13} strokeWidth={1.9} aria-hidden="true" />
                {formatLength(boat.length_m)}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Paese</dt>
              <dd>
                <LocateFixed size={13} strokeWidth={1.9} aria-hidden="true" />
                {formatCountry(boat.countries[0])}
              </dd>
            </div>
          </dl>
          <small>
            <Layers2 size={13} strokeWidth={1.9} aria-hidden="true" />
            {pluralize(boat.listing_count, "annuncio", "annunci")}
            {boat.source_count > 1 ? ` su ${boat.source_count} portali` : ""}
          </small>
          {error ? <em role="status">{error}</em> : null}
        </div>
      </article>

      {pickerOpen ? (
        <dialog
          ref={dialogRef}
          className="portal-picker"
          aria-labelledby={`${titleId}-portal-title`}
          onCancel={() => setPickerOpen(false)}
          onClose={() => setPickerOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="portal-picker__panel">
            <div className="portal-picker__head">
              <span>{listings.length} portali disponibili</span>
              <h2 id={`${titleId}-portal-title`}>{name}</h2>
              <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Chiudi scelta portale">
                Chiudi
              </button>
            </div>
            <div className="portal-picker__list">
              {listings.map((listing) => (
                <a key={listing.listing_uid} href={listing.url ?? "#"} target="_blank" rel="noreferrer" onClick={() => dialogRef.current?.close()}>
                  <span>
                    <strong>{formatSource(listing.source)}</strong>
                    <small>{listing.broker || listing.location || listing.title || "Annuncio originale"}</small>
                  </span>
                  <span>
                    <small>{listing.country ? formatCountry(listing.country) : "Paese n/d"}</small>
                    <strong>{formatPrice(listing.price)}</strong>
                  </span>
                  <SquareArrowOutUpRight size={17} strokeWidth={1.9} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}

function uniqueListingsWithUrls(listings: BoatListing[]): BoatListing[] {
  const seen = new Set<string>();
  return listings
    .filter((listing) => isExternalUrl(listing.url))
    .sort((a, b) => Number(Boolean(b.is_representative)) - Number(Boolean(a.is_representative)))
    .filter((listing) => {
      const url = String(listing.url);
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    });
}

function isExternalUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function openPortal(url: string | null) {
  if (!isExternalUrl(url)) return;
  window.open(url, "_blank", "noopener,noreferrer");
}

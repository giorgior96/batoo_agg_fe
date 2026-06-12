import type { Metadata } from "next";
import { BrandLockup } from "@/components/search/BrandLockup";
import { OceanBackground } from "@/components/search/OceanBackground";
import { SearchForm } from "@/components/search/SearchForm";
import { getSearchFilters } from "@/lib/api/filters";

export const metadata: Metadata = {
  title: "Batoo Search",
  description: "Cerca barche in vendita in Europa dal database Batoo.",
};

export default async function HomePage() {
  const filtersEnvelope = await getSearchFilters().catch(() => null);

  return (
    <main className="search-home">
      <OceanBackground />
      <BrandLockup className="search-home__brand" />
      <section className="search-home__hero" aria-label="Ricerca barche">
        <div className="search-home__copy">
          <h1>Trova la barca giusta.</h1>
          <p>Tutte le barche in vendita in Europa, in un solo posto.</p>
        </div>
        <SearchForm filters={filtersEnvelope?.data ?? null} showEssentialFilters />
      </section>
    </main>
  );
}

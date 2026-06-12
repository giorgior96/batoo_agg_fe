import Link from "next/link";
import { searchPath } from "@/lib/api/search";
import type { SearchMeta, SearchQuery } from "@/lib/types/api";

export function SearchPager({ meta, current }: { meta: SearchMeta; current: SearchQuery }) {
  return (
    <nav className="search-pager" aria-label="Paginazione risultati">
      {meta.has_previous_page ? <Link href={searchPath({ ...current, page: meta.page - 1 })}>Precedente</Link> : <span>Precedente</span>}
      <strong>Pagina {meta.page}</strong>
      {meta.has_next_page ? <Link href={searchPath({ ...current, page: meta.page + 1 })}>Successiva</Link> : <span>Successiva</span>}
    </nav>
  );
}

"use client";

import { ArrowUpDown } from "lucide-react";
import type { FormEvent } from "react";
import { useRef } from "react";
import { SelectMenu } from "@/components/search/SelectMenu";
import type { SearchSort } from "@/lib/types/api";
import type { SearchHiddenField } from "@/components/search/SearchForm";

type SearchSortControlProps = {
  currentSort: SearchSort;
  hiddenFields: SearchHiddenField[];
};

const sortOptions: Array<[SearchSort, string]> = [
  ["relevance", "Rilevanza"],
  ["price_asc", "Prezzo crescente"],
  ["price_desc", "Prezzo decrescente"],
  ["year_desc", "Anno piu recente"],
  ["year_asc", "Anno meno recente"],
  ["length_asc", "Lunghezza crescente"],
  ["length_desc", "Lunghezza decrescente"],
];

export function SearchSortControl({ currentSort, hiddenFields }: SearchSortControlProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const sortMenuOptions = sortOptions.map(([value, label]) => ({ value, label }));

  return (
    <form ref={formRef} className="results-sort" action="/search" method="get" onSubmit={handleSortSubmit}>
      {hiddenFields.map((field, index) => (
        <input key={`${field.name}-${index}`} type="hidden" name={field.name} value={String(field.value)} />
      ))}
      <span id="results-sort-label">
        <ArrowUpDown size={16} strokeWidth={1.9} aria-hidden="true" />
        <span>Ordina</span>
      </span>
      <SelectMenu
        id="results-sort"
        name="sort"
        defaultValue={currentSort}
        placeholder="Rilevanza"
        options={sortMenuOptions}
        ariaLabelledBy="results-sort-label"
        className="select-menu--sort"
        onValueChange={() => {
          window.setTimeout(() => formRef.current?.requestSubmit(), 0);
        }}
      />
    </form>
  );
}

function handleSortSubmit(event: FormEvent<HTMLFormElement>) {
  const form = event.currentTarget;
  const params = new URLSearchParams();

  for (const [key, value] of new FormData(form).entries()) {
    const normalized = String(value).trim();
    if (!normalized || key === "page" || (key === "sort" && normalized === "relevance")) continue;
    params.append(key, normalized);
  }

  event.preventDefault();
  const serialized = params.toString();
  window.location.assign(serialized ? `${form.action}?${serialized}` : form.action);
}

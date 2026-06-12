import { describe, expect, it } from "vitest";
import { searchPath, searchParamsFromQuery } from "@/lib/api/search";

describe("search query helpers", () => {
  it("builds stable search URLs", () => {
    expect(searchPath({ q: "Axopar 37", page: 2, sort: "year_desc" })).toBe("/search?q=Axopar+37&page=2&sort=year_desc");
  });

  it("preserves repeated array params", () => {
    const params = searchParamsFromQuery({ country: ["IT", "FR"], source: "boat24" });

    expect(params.getAll("country")).toEqual(["IT", "FR"]);
    expect(params.get("source")).toBe("boat24");
  });
});

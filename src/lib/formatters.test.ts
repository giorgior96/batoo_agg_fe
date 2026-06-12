import { describe, expect, it } from "vitest";
import { boatDisplayName, formatCountry, formatLength, formatPrice, pluralize } from "@/lib/formatters";

describe("formatters", () => {
  it("formats core boat values", () => {
    expect(formatLength(11.54)).toBe("11,5 m");
    expect(formatCountry("IT")).toBe("Italia");
    expect(formatPrice({ min: 250000, max: 255000, display: null }).replaceAll("\u00a0", " ")).toBe("250.000 € - 255.000 €");
    expect(pluralize(2, "annuncio", "annunci")).toBe("2 annunci");
  });

  it("builds safe boat names without raw titles", () => {
    expect(boatDisplayName({ builder: "Axopar", model: "37 XC" })).toBe("Axopar 37 XC");
    expect(boatDisplayName({ boat_identity: "Princess V50", builder: "Princess", model: "V50" })).toBe("Princess V50");
  });
});

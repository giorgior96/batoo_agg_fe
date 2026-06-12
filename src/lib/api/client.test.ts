import { describe, expect, it, vi } from "vitest";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

describe("apiFetch", () => {
  it("parses success envelopes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ data: [{ boat_uid: "boat-1" }], meta: { total: 1 } }), { status: 200 })),
    );

    const result = await apiFetch<Array<{ boat_uid: string }>, { total: number }>("/api/v1/search");

    expect(result.data[0].boat_uid).toBe("boat-1");
    expect(result.meta.total).toBe(1);
    vi.unstubAllGlobals();
  });

  it("throws typed errors for API error envelopes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: { code: "not_found", message: "Boat not found", details: {} } }), { status: 404 })),
    );

    await expect(apiFetch("/api/v1/boats/missing")).rejects.toMatchObject({
      code: "not_found",
      status: 404,
      message: "Boat not found",
    } satisfies Partial<ApiRequestError>);
    vi.unstubAllGlobals();
  });
});

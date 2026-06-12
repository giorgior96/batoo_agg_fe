import { NextResponse } from "next/server";
import { ApiRequestError } from "@/lib/api/client";
import { getBoatListings } from "@/lib/api/boats";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ boatUid: string }> }) {
  const { boatUid } = await params;

  try {
    const payload = await getBoatListings(boatUid);
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return NextResponse.json(
        {
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        error: {
          code: "boat_listings_proxy_error",
          message: "Listing non disponibili",
          details: {},
        },
      },
      { status: 502 },
    );
  }
}

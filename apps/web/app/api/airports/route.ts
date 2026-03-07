import { NextResponse } from "next/server";
import { getAmadeusToken } from "@/lib/amadeus";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("keyword");

  if (!keyword || keyword.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const token = await getAmadeusToken();
    const res = await fetch(
      `https://test.api.amadeus.com/v1/reference-data/locations?subType=CITY,AIRPORT&keyword=${keyword}&page[limit]=10`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) throw new Error("Amadeus API error");

    const data = await res.json();
    return NextResponse.json(data.data || []);
  } catch (error) {
    console.error("Airport search error:", error);
    return NextResponse.json(
      { error: "Failed to fetch airports" },
      { status: 500 },
    );
  }
}

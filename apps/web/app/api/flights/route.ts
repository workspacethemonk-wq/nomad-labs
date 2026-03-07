import { NextResponse } from "next/server";
import { getAmadeusToken } from "@/lib/amadeus";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get("origin");
  const dest = searchParams.get("destination");
  const date = searchParams.get("date"); // YYYY-MM-DD

  const currency = searchParams.get("currency") || "USD";
  if (!origin || !dest || !date) {
    return NextResponse.json(
      { error: "Missing required parameters" },
      { status: 400 },
    );
  }

  try {
    const token = await getAmadeusToken();
    const res = await fetch(
      `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${dest}&departureDate=${date}&adults=1&currencyCode=${currency}&max=20`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!res.ok) throw new Error("Amadeus flight offers error");

    const data = await res.json();
    return NextResponse.json(data.data || []);
  } catch (error) {
    console.error("Flight fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch flights" },
      { status: 500 },
    );
  }
}

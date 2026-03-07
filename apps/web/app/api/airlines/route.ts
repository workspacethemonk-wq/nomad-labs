import { NextResponse } from "next/server";

const AIRLABS_API_KEY = process.env.AIRLABS_API_KEY;

const airlineCache: Record<string, any> = {};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const iataCode = searchParams.get("iata_code");

  if (!iataCode) {
    return NextResponse.json({ error: "iata_code is required" }, { status: 400 });
  }

  if (airlineCache[iataCode]) {
    return NextResponse.json(airlineCache[iataCode]);
  }

  if (!AIRLABS_API_KEY) {
    return NextResponse.json({ error: "AIRLABS_API_KEY not configured" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://airlabs.co/api/v9/airlines?iata_code=${iataCode}&api_key=${AIRLABS_API_KEY}`,
    );
    const data = await res.json();

    if (data.response?.[0]) {
      const airlineInfo = data.response[0];
      airlineCache[iataCode] = airlineInfo;
      return NextResponse.json(airlineInfo);
    }

    return NextResponse.json({ error: "Airline not found" }, { status: 404 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch airline" }, { status: 500 });
  }
}

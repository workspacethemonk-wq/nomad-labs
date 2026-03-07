interface AirlineInfo {
  name: string;
  iata_code: string;
  icao_code?: string;
  logo?: string;
  country_iso?: string;
}

export async function fetchAirlineDetails(iataCode: string): Promise<AirlineInfo | null> {
  try {
    const res = await fetch(`/api/airlines?iata_code=${iataCode}`);
    if (!res.ok) return null;
    
    const airlineInfo = await res.json();
    if (airlineInfo?.name) {
      return airlineInfo;
    }
  } catch (e) {
    console.error("Failed to fetch airline details:", e);
  }
  return null;
}

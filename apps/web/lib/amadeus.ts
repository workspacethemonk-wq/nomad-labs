let cachedToken = "";
let tokenExpiry = 0;

export async function getAmadeusToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }
  const clientId = process.env.AMADEUS_API_KEY;
  const clientSecret = process.env.AMADEUS_API_SECRET;

  const response = await fetch(
    "https://test.api.amadeus.com/v1/security/oauth2/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId!,
        client_secret: clientSecret!,
      }),
    },
  );

  if (!response.ok) throw new Error("Failed to authenticate with Amadeus");
  const data = await response.json();

  cachedToken = data.access_token;
  // Subtract 100 seconds from expires_in as a buffer
  tokenExpiry = Date.now() + (data.expires_in - 100) * 1000;
  return cachedToken;
}

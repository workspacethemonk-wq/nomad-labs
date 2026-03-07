import Anthropic from "@anthropic-ai/sdk";

export interface Route {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  daysAway: number;
  volatilityScore: number;
  subscribers: number;
}

export interface FetchPlan {
  shouldFetchNow: boolean;
  intervalMinutes: number;
  reasoning: string;
}

export interface ScoutAgentConfig {
  routes: Route[];
  pollingStrategy: "aggressive" | "balanced" | "conservative";
  apiProviders: string[];
  learningEnabled: boolean;
}

export class ScoutAgent {
  private config: ScoutAgentConfig;
  private llm: Anthropic;

  constructor(config: ScoutAgentConfig) {
    this.config = config;
    const apiKey = process.env.ANTHROPIC_API_KEY;
    console.log("apiKey", apiKey);

    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is not set");
    }
    this.llm = new Anthropic({
      apiKey,
    });
  }

  // Helper methods to simulate data gathering
  private async analyzeVolatility(route: Route): Promise<number> {
    // In a real system, query TimescaleDB via Prisma
    return route.volatilityScore || 0.5; // Dummy value
  }

  private async getUserInterest(route: Route): Promise<number> {
    // Query Postgres for user watch count
    return route.subscribers || 10; // Dummy value
  }

  private async estimateCost(): Promise<number> {
    // Amadeus/Duffel API cost estimation
    return 0.02; // Dummy $0.02 per call
  }

  // 🧠 AUTONOMOUS DECISION MAKING
  async decideNextFetch(route: Route): Promise<FetchPlan> {
    const historicalVolatility = await this.analyzeVolatility(route);
    const userDemand = await this.getUserInterest(route);
    const apiCost = await this.estimateCost();

    try {
      // LLM-powered decision using Claude
      const response = await this.llm.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 300,
        temperature: 0.2, // Low temperature for consistent logic
        system:
          "You are the Decision Engine for a flight fare intelligence platform. You determine if a flight route should be fetched from the API right now, and what the next polling interval should be based on volatility, demand, and cost. Output MUST be valid JSON matching the FetchPlan interface.",
        messages: [
          {
            role: "user",
            content: `Evaluate this route. Volatility (0-1): ${historicalVolatility}, Subscribers: ${userDemand}, Cost per call: $${apiCost}. Days until departure: ${route.daysAway}. Return a JSON object with 'shouldFetchNow' (boolean), 'intervalMinutes' (number), and 'reasoning' (string).`,
          },
        ],
      });

      let decisionText =
        response.content[0].type === "text" ? response.content[0].text : "{}";

      // Handle markdown code blocks if present
      const jsonMatch =
        decisionText.match(/```json\n([\s\S]*?)\n```/) ||
        decisionText.match(/```([\s\S]*?)```/);
      if (jsonMatch) {
        decisionText = jsonMatch[1];
      }

      const plan: FetchPlan = JSON.parse(decisionText.trim());
      return plan;
    } catch (error) {
      console.error(
        "LLM Decision Failed. Falling back to default strategy",
        error,
      );
      return {
        shouldFetchNow: true,
        intervalMinutes: 60,
        reasoning: "Fallback due to LLM error",
      };
    }
  }

  // 🎯 SMART RATE LIMITING
  async fetchWithBackoff(route: Route): Promise<any> {
    // 1. Get the plan from Claude
    const strategy = await this.decideNextFetch(route);

    console.log(
      `[Scout] Decision for ${route.origin}-${route.destination}:`,
      strategy,
    );

    if (strategy.shouldFetchNow) {
      // 2. Execute fetching from Amadeus / Duffel
      console.log(
        `[Scout] Fetching data now. Next fetch in ${strategy.intervalMinutes} minutes.`,
      );
      // return this.executor.fetch(...)
      return { status: "fetched", data: {} };
    } else {
      console.log(
        `[Scout] Skipping fetch. Waiting for ${strategy.intervalMinutes} minutes.`,
      );
      return { status: "skipped" };
    }
  }
}

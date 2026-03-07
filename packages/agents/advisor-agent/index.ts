export class AdvisorAgent {
  async generateInsights(payload: any): Promise<{ status: string }> {
    console.log("[Advisor] Received job payload:", payload);
    // Placeholder logic
    return { status: "insights-generated" };
  }
}

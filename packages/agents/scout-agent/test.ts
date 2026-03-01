import { ScoutAgent, Route } from './core';
import dotenv from 'dotenv';
dotenv.config();

const config = {
  routes: [
    {
      origin: 'JFK',
      destination: 'LHR',
      departureDate: '2026-06-15',
      daysAway: 105,
      volatilityScore: 0.8, // highly volatile test case
      subscribers: 150
    },
    {
      origin: 'LHR',
      destination: 'DXB',
      departureDate: '2026-04-10',
      daysAway: 40,
      volatilityScore: 0.2, // stable test case
      subscribers: 20
    }
  ],
  pollingStrategy: 'balanced' as const,
  apiProviders: ['amadeus'],
  learningEnabled: true
};

async function testFetchWithBackoff() {
  const agent = new ScoutAgent(config);
  
  console.log("Testing Route 1 (High volatility, high demand): JFK to LHR");
  await agent.fetchWithBackoff(config.routes[0]);
  
  console.log("\nTesting Route 2 (Low volatility, low demand): LHR to DXB");
  await agent.fetchWithBackoff(config.routes[1]);
}

testFetchWithBackoff().then(() => console.log('Test complete.')).catch(console.error);

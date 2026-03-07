import path from "path";
import dotenv from "dotenv";

// Load environment variables from the project root
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
import { Worker, Queue, Job } from "bullmq";
import { ScoutAgent } from "@thenomadlabs/scout-agent";
import { OptimizerAgent } from "@thenomadlabs/optimizer-agent";
import { AdvisorAgent } from "@thenomadlabs/advisor-agent";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// BullMQ connection (use REDIS_URL or host/port)
const redisUrl = process.env.REDIS_URL;
const connection = redisUrl
  ? { url: redisUrl }
  : {
      host: process.env.REDIS_HOST ?? "127.0.0.1",
      port: Number(process.env.REDIS_PORT ?? 6379),
    };

// Queues
const scoutQueue = new Queue("scout", { connection });
const optimizerQueue = new Queue("optimizer", { connection });
const advisorQueue = new Queue("advisor", { connection });

// Agents & Database
console.log(
  "🛠️ Initializing Prisma with URL:",
  process.env.DATABASE_URL ? "DEFINED" : "UNDEFINED",
);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const scout = new ScoutAgent({
  routes: [],
  pollingStrategy: "balanced",
  apiProviders: ["amadeus"],
  learningEnabled: true,
});
const optimizer = new OptimizerAgent();
const advisor = new AdvisorAgent();

// Workers
new Worker(
  "scout",
  async (job: Job) => {
    await scout.fetchWithBackoff(job.data);
  },
  { connection },
);

new Worker(
  "optimizer",
  async (job: Job) => {
    await optimizer.analyze(job.data);
  },
  { connection },
);

new Worker(
  "advisor",
  async (job: Job) => {
    await advisor.generateInsights(job.data);
  },
  { connection },
);

// 🚀 HOURLY PRICE TRACKER CRON
const trackerQueue = new Queue("tracker", { connection });

new Worker(
  "tracker",
  async () => {
    console.log("🕒 Running hourly price tracking for all active reminders...");
    const activeReminders = await prisma.reminder.findMany({
      where: { isActive: true },
    });

    for (const reminder of activeReminders) {
      try {
        // Use ScoutAgent to decide if we should fetch
        const route = {
          origin: reminder.origin,
          destination: reminder.destination,
          departureDate: reminder.date.toISOString().split("T")[0],
          daysAway: Math.ceil(
            (reminder.date.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
          ),
          volatilityScore: 0.5,
          subscribers: 1,
        };

        const decision = await scout.decideNextFetch(route);
        console.log(
          `[Tracker] Decision for ${reminder.origin}-${reminder.destination}: ${decision.shouldFetchNow ? "FETCH" : "SKIP"}`,
        );

        if (decision.shouldFetchNow) {
          // Push a job to the scout queue to handle the actual fetching
          await scoutQueue.add(`price-fetch-${reminder.id}`, {
            reminderId: reminder.id,
            ...route,
          });
        }
      } catch (err) {
        console.error(`Failed to process reminder ${reminder.id}:`, err);
      }
    }
  },
  { connection },
);

async function scheduleCronJobs() {
  // Global hourly tracker
  await trackerQueue.add(
    "hourly-tracking",
    {},
    { repeat: { pattern: "0 * * * *" } }, // Every hour
  );

  // Initial scout fetch example (legacy)
  await scoutQueue.add(
    "scout-fetch",
    {},
    { repeat: { pattern: "*/5 * * * *" } },
  );
}

scheduleCronJobs().catch(console.error);

console.log("🚀 Workers started – listening on BullMQ queues");

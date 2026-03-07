const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
require("dotenv").config({ path: "../../.env" });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const reminders = await prisma.reminder.findMany();
  console.log("--- Reminders in DB ---");
  console.log(JSON.stringify(reminders, null, 2));
  console.log("-----------------------");

  const users = await prisma.user.findMany();
  console.log("--- Users in DB ---");
  console.log(JSON.stringify(users, null, 2));
  console.log("-----------------------");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

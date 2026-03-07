const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const reminders = await prisma.reminder.findMany();
  console.log("--- Reminders in DB ---");
  console.log(JSON.stringify(reminders, null, 2));
  console.log("-----------------------");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

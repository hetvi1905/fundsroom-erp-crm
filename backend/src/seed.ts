import prisma from "./prismaClient";
import bcrypt from "bcryptjs";

async function main() {
  const password = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: password,
      role: "ADMIN"
    }
  });

  const salesPassword = await bcrypt.hash("sales123", 10);
  await prisma.user.upsert({
    where: { username: "sales" },
    update: {},
    create: {
      username: "sales",
      password: salesPassword,
      role: "SALES"
    }
  });

  console.log("Database seeded successfully");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

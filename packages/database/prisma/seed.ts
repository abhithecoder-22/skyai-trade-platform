import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Sample HS codes
  await prisma.hsCode.createMany({
    skipDuplicates: true,
    data: [
      { code: "0901.11", description: "Coffee, not roasted, not decaffeinated", chapter: "09", requiresLicense: false },
      { code: "0901.12", description: "Coffee, not roasted, decaffeinated", chapter: "09", requiresLicense: false },
      { code: "8471.30", description: "Portable digital automatic data processing machines", chapter: "84", requiresLicense: false },
      { code: "6204.62", description: "Women's trousers of cotton", chapter: "62", requiresLicense: false },
      { code: "3004.90", description: "Medicaments, measured doses", chapter: "30", requiresLicense: true },
    ],
  });

  // Sample restricted countries
  await prisma.restrictedCountry.createMany({
    skipDuplicates: true,
    data: [
      { countryCode: "KP", reason: "Comprehensive trade sanctions", isActive: true },
      { countryCode: "IR", reason: "Export restrictions apply", isActive: true },
      { countryCode: "SY", reason: "Trade sanctions in effect", isActive: true },
    ],
  });

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

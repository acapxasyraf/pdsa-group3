import "dotenv/config";

import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient, SurveyStatus } from "../lib/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const existingDraft = await prisma.survey.findFirst({
    where: { status: SurveyStatus.DRAFT },
  });

  if (existingDraft) {
    return;
  }

  await prisma.survey.create({
    data: {
      title: "PSDA Draft Survey",
      description: "Working draft for the next published questionnaire.",
      status: SurveyStatus.DRAFT,
      isActive: false,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

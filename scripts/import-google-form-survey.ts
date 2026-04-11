import "dotenv/config";

import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient, QuestionType, SurveyStatus } from "../lib/generated/prisma/client";

const malaysiaStates = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "Kuala Lumpur",
  "Labuan",
  "Putrajaya",
];

type ImportQuestion = {
  label: string;
  description?: string;
  type: QuestionType;
  options?: string[];
  config?: {
    min?: number;
    max?: number;
    placeholder?: string;
  };
};

const surveyDefinition = {
  title: "Domestic Tourism Survey (Malaysia 2025 Study)",
  description:
    "This survey aims to study domestic travel behavior, expenditure patterns, and preferences among residents in Malaysia.",
  questions: [
    {
      label: "Age Group",
      description: "Section A: Respondent Profile",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Below 18", "18–24", "25–34", "35–44", "45–54", "55 and above"],
    },
    {
      label: "Gender",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Male", "Female", "Prefer not to say"],
    },
    {
      label: "State of Residence",
      type: QuestionType.DROPDOWN,
      options: malaysiaStates,
    },
    {
      label: "Employment Status",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Student", "Employed", "Self-employed", "Unemployed", "Retired"],
    },
    {
      label: "Monthly Income Range",
      type: QuestionType.SINGLE_CHOICE,
      options: [
        "Below RM2,000",
        "RM2,000 – RM4,999",
        "RM5,000 – RM7,999",
        "RM8,000 – RM10,999",
        "RM11,000 and above",
      ],
    },
    {
      label: "Did you travel within Malaysia in the past 6 months?",
      description: "Section B: Travel Behaviour",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Yes", "No"],
    },
    {
      label: "How many domestic trips did you make?",
      type: QuestionType.SHORT_TEXT,
      config: {
        placeholder: "Enter a number",
      },
    },
    {
      label: "What was the main purpose of your trip?",
      type: QuestionType.MULTIPLE_CHOICE,
      options: ["Leisure / Holiday", "Visiting friends & relatives", "Business", "Others"],
    },
    {
      label: "What type of accommodation did you use?",
      type: QuestionType.MULTIPLE_CHOICE,
      options: ["Hotel", "Homestay / Airbnb", "Stayed with friends/relatives", "Others"],
    },
    {
      label: "What was your main mode of transport?",
      type: QuestionType.MULTIPLE_CHOICE,
      options: ["Private car", "Flight", "Bus", "Train", "Others"],
    },
    {
      label: "Total spending for the trip (RM)",
      description: "Section C: Travel Expenditure",
      type: QuestionType.SHORT_TEXT,
      config: {
        placeholder: "Enter the amount in RM",
      },
    },
    {
      label: "What factors influenced your destination choice?",
      description: "Section D: Travel Preferences & Trends",
      type: QuestionType.MULTIPLE_CHOICE,
      options: ["Cost", "Attractions", "Accessibility", "Recommendations", "Social media", "Others"],
    },
    {
      label: "When do you usually travel?",
      type: QuestionType.MULTIPLE_CHOICE,
      options: ["Public holidays", "School holidays", "Weekends", "Anytime"],
    },
    {
      label: "Overall satisfaction with your trip",
      description: "Section E: Satisfaction & Experience · 1 = Very dissatisfied, 5 = Very satisfied",
      type: QuestionType.NUMERIC_SCALE,
      config: {
        min: 1,
        max: 5,
      },
    },
    {
      label: "Would you revisit the same destination?",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Yes", "No"],
    },
    {
      label: "Would you recommend it to others?",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Yes", "No"],
    },
    {
      label: "Do you plan to travel domestically in the next 6 months?",
      description: "Section F: Future Travel Intentions",
      type: QuestionType.SINGLE_CHOICE,
      options: ["Yes", "No", "Not sure"],
    },
    {
      label: "What would encourage you to travel more?",
      type: QuestionType.MULTIPLE_CHOICE,
      options: ["Lower costs", "Better promotions", "Improved transport", "More attractions", "Others"],
    },
  ] satisfies ImportQuestion[],
};

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const adapter = new PrismaNeon({ connectionString });
  const db = new PrismaClient({ adapter });

  try {
    await db.$transaction(async (transaction) => {
      await transaction.survey.updateMany({
        where: { isActive: true },
        data: {
          isActive: false,
          status: SurveyStatus.ARCHIVED,
        },
      });

      await transaction.survey.create({
        data: {
          title: surveyDefinition.title,
          description: surveyDefinition.description,
          status: SurveyStatus.PUBLISHED,
          isActive: true,
          questions: {
            create: surveyDefinition.questions.map((question, index) => ({
              position: index + 1,
              label: question.label,
              description: question.description ?? null,
              type: question.type,
              required: true,
              config: question.config ?? undefined,
              options: {
                create: (question.options ?? []).map((option, optionIndex) => ({
                  position: optionIndex + 1,
                  label: option,
                  value: option,
                })),
              },
            })),
          },
        },
      });
    });
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

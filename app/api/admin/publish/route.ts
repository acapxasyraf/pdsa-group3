import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
import { SurveyStatus } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import { publishSurveySchema } from "@/lib/validators/survey";

export async function POST(request: Request) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json();
  const parsedPayload = publishSurveySchema.safeParse(body);

  if (!parsedPayload.success) {
    return NextResponse.json({ message: "Invalid survey publish payload." }, { status: 400 });
  }

  const draftSurvey = await db.survey.findUnique({
    where: { id: parsedPayload.data.surveyId },
    include: {
      questions: {
        include: {
          options: {
            orderBy: { position: "asc" },
          },
        },
        orderBy: { position: "asc" },
      },
    },
  });

  if (!draftSurvey || draftSurvey.status !== SurveyStatus.DRAFT) {
    return NextResponse.json({ message: "Draft survey not found." }, { status: 404 });
  }

  if (draftSurvey.questions.length === 0) {
    return NextResponse.json(
      { message: "Add at least one question before publishing." },
      { status: 400 },
    );
  }

  await db.$transaction(async (transaction) => {
    try {
      await transaction.survey.updateMany({
        data: { isActive: false },
      });

      await transaction.survey.update({
        where: { id: draftSurvey.id },
        data: {
          status: SurveyStatus.PUBLISHED,
          isActive: true,
        },
      });

      await transaction.survey.create({
        data: {
          title: draftSurvey.title,
          description: draftSurvey.description,
          status: SurveyStatus.DRAFT,
          isActive: false,
          questions: {
            create: draftSurvey.questions.map((question) => ({
              position: question.position,
              label: question.label,
              description: question.description,
              type: question.type,
              required: question.required,
              config: question.config ?? undefined,
              options: {
                create: question.options.map((option) => ({
                  position: option.position,
                  label: option.label,
                  value: option.value,
                })),
              },
            })),
          },
        },
      });
    } catch (error) {
      throw error;
    }
  });

  return NextResponse.json({ message: "Survey published successfully." });
}

import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
import { SurveyStatus } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import { ensureDraftSurvey } from "@/lib/surveys";
import { questionEditorSchema } from "@/lib/validators/survey";

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const draftSurvey = await ensureDraftSurvey();

  return NextResponse.json({ draftSurvey });
}

export async function POST(request: Request) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json();
  const parsedPayload = questionEditorSchema.safeParse(body);

  if (!parsedPayload.success) {
    return NextResponse.json({ message: "Invalid draft survey payload." }, { status: 400 });
  }

  const normalizedQuestions = parsedPayload.data.questions.map((question) => ({
    position: question.position,
    label: question.label,
    description: question.description || null,
    type: question.type,
    required: question.required,
    config: question.config ?? undefined,
    options: question.options.map((option, index) => ({
      position: index + 1,
      label: option.label,
      value: option.value,
    })),
  }));

  await db.$transaction(async (transaction) => {
    try {
      if (parsedPayload.data.editorMode === "published") {
        const activeSurvey = await transaction.survey.findUnique({
          where: { id: parsedPayload.data.surveyId },
        });

        if (!activeSurvey || activeSurvey.status !== SurveyStatus.PUBLISHED) {
          throw new Error("Published survey not found.");
        }

        await transaction.survey.update({
          where: { id: activeSurvey.id },
          data: {
            isActive: false,
            status: SurveyStatus.ARCHIVED,
          },
        });

        await transaction.survey.create({
          data: {
            title: parsedPayload.data.title,
            description: parsedPayload.data.description || null,
            status: SurveyStatus.PUBLISHED,
            isActive: true,
            questions: {
              create: normalizedQuestions.map((question) => ({
                position: question.position,
                label: question.label,
                description: question.description,
                type: question.type,
                required: question.required,
                config: question.config,
                options: {
                  create: question.options,
                },
              })),
            },
          },
        });

        const draftSurvey = await transaction.survey.findFirst({
          where: { status: SurveyStatus.DRAFT },
        });

        if (draftSurvey) {
          await transaction.survey.update({
            where: { id: draftSurvey.id },
            data: {
              title: parsedPayload.data.title,
              description: parsedPayload.data.description || null,
            },
          });

          await transaction.question.deleteMany({
            where: { surveyId: draftSurvey.id },
          });

          for (const question of normalizedQuestions) {
            await transaction.question.create({
              data: {
                surveyId: draftSurvey.id,
                position: question.position,
                label: question.label,
                description: question.description,
                type: question.type,
                required: question.required,
                config: question.config,
                options: {
                  create: question.options,
                },
              },
            });
          }
        }

        return;
      }

      await transaction.survey.update({
        where: { id: parsedPayload.data.surveyId },
        data: {
          title: parsedPayload.data.title,
          description: parsedPayload.data.description || null,
        },
      });

      await transaction.question.deleteMany({
        where: { surveyId: parsedPayload.data.surveyId },
      });

      for (const question of normalizedQuestions) {
        await transaction.question.create({
          data: {
            surveyId: parsedPayload.data.surveyId,
            position: question.position,
            label: question.label,
            description: question.description,
            type: question.type,
            required: question.required,
            config: question.config,
            options: {
              create: question.options,
            },
          },
        });
      }
    } catch (error) {
      throw error;
    }
  });

  return NextResponse.json({
    message:
      parsedPayload.data.editorMode === "published"
        ? "Published survey updated successfully."
        : "Draft survey updated successfully.",
  });
}

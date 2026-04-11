import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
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

  await db.$transaction(async (transaction) => {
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

    for (const question of parsedPayload.data.questions) {
      await transaction.question.create({
        data: {
          surveyId: parsedPayload.data.surveyId,
          position: question.position,
          label: question.label,
          description: question.description || null,
          type: question.type,
          required: question.required,
          config: question.config ?? undefined,
          options: {
            create: question.options.map((option, index) => ({
              position: index + 1,
              label: option.label,
              value: option.value,
            })),
          },
        },
      });
    }
  });

  return NextResponse.json({ message: "Draft survey updated successfully." });
}

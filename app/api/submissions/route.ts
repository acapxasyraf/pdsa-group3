import { Prisma } from "@/lib/generated/prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db";
import { getRequestMetadata } from "@/lib/request-metadata";
import { getActiveSurvey } from "@/lib/surveys";
import { submissionSchema } from "@/lib/validators/submission";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsedPayload = submissionSchema.safeParse(body);

  if (!parsedPayload.success) {
    return NextResponse.json(
      { message: "Please review the form fields and try again." },
      { status: 400 },
    );
  }

  const survey = await getActiveSurvey();

  if (!survey || survey.id !== parsedPayload.data.surveyId) {
    return NextResponse.json(
      { message: "The requested survey is no longer active." },
      { status: 404 },
    );
  }

  const answersById = new Map(
    parsedPayload.data.answers.map((answer) => [answer.questionId, answer.value]),
  );

  for (const question of survey.questions) {
    const value = answersById.get(question.id);

    if (
      question.required &&
      (value === undefined || value === "" || (Array.isArray(value) && value.length === 0))
    ) {
      return NextResponse.json(
        { message: `Question "${question.label}" is required.` },
        { status: 400 },
      );
    }
  }

  const requestMetadata = getRequestMetadata(request);

  try {
    await db.$transaction(async (transaction) => {
      const submission = await transaction.submission.create({
        data: {
          surveyId: survey.id,
          respondentName: parsedPayload.data.respondentName.trim(),
          respondentEmail: parsedPayload.data.respondentEmail.trim().toLowerCase(),
          ipAddress: requestMetadata.ipAddress,
          userAgent: requestMetadata.userAgent,
          browserName: requestMetadata.browserName,
          browserVersion: requestMetadata.browserVersion,
          deviceType: requestMetadata.deviceType,
          deviceVendor: requestMetadata.deviceVendor,
          deviceModel: requestMetadata.deviceModel,
          osName: requestMetadata.osName,
          osVersion: requestMetadata.osVersion,
        },
      });

      for (const question of survey.questions) {
        const value = answersById.get(question.id);

        if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
          continue;
        }

        await transaction.answer.create({
          data: {
            submissionId: submission.id,
            questionId: question.id,
            textValue: typeof value === "string" ? value : null,
            numberValue: typeof value === "number" ? value : null,
            jsonValue:
              Array.isArray(value) || typeof value === "string" ? value : undefined,
          },
        });
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          message:
            "A response with this email has already been submitted for the active survey.",
        },
        { status: 409 },
      );
    }

    throw error;
  }

  return NextResponse.json({ message: "Submission created successfully." }, { status: 201 });
}

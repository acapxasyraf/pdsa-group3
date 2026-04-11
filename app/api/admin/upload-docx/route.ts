import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseDocxFile } from "@/lib/docx-parser";
import { ensureDraftSurvey } from "@/lib/surveys";

export async function POST(request: Request) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const surveyId = String(formData.get("surveyId") ?? "");

  if (!(file instanceof File) || !file.name.endsWith(".docx")) {
    return NextResponse.json({ message: "Please upload a valid DOCX file." }, { status: 400 });
  }

  const draftSurvey = await ensureDraftSurvey();

  if (draftSurvey.id !== surveyId) {
    return NextResponse.json({ message: "Draft survey not found." }, { status: 404 });
  }

  const parsed = await parseDocxFile(file);

  if (parsed.items.length === 0) {
    return NextResponse.json(
      { message: "No question-like content could be extracted from the DOCX file." },
      { status: 400 },
    );
  }

  await db.$transaction(async (transaction) => {
    await transaction.questionImportDraft.create({
      data: {
        surveyId: draftSurvey.id,
        sourceFileName: file.name,
        rawText: parsed.rawText,
        items: parsed.items,
      },
    });

    await transaction.question.deleteMany({
      where: { surveyId: draftSurvey.id },
    });

    for (const [index, item] of parsed.items.entries()) {
      await transaction.question.create({
        data: {
          surveyId: draftSurvey.id,
          position: index + 1,
          label: item.prompt,
          description: item.description,
          type: item.type,
          required: Boolean(item.required),
          config: item.config ?? undefined,
          options: {
            create: (item.options ?? []).map((option, optionIndex) => ({
              position: optionIndex + 1,
              label: option,
              value: option,
            })),
          },
        },
      });
    }
  });

  return NextResponse.json({ message: "DOCX draft imported successfully." });
}

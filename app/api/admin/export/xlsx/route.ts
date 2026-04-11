import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { createWorkbook } from "@/lib/export";
import { getActiveSurvey } from "@/lib/surveys";

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const activeSurvey = await getActiveSurvey();

  if (!activeSurvey) {
    return NextResponse.json({ message: "No active survey found." }, { status: 404 });
  }

  const submissions = await db.submission.findMany({
    where: { surveyId: activeSurvey.id },
    orderBy: { createdAt: "asc" },
    include: {
      answers: true,
    },
  });

  const workbook = createWorkbook(activeSurvey, submissions);

  return new NextResponse(workbook, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="psda-responses.xlsx"',
    },
  });
}

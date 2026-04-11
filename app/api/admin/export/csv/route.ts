import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { createCsvExport } from "@/lib/export";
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

  const csv = createCsvExport(activeSurvey, submissions);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="psda-responses.csv"',
    },
  });
}

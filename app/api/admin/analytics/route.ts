import { NextResponse } from "next/server";

import { buildAnalyticsSnapshot } from "@/lib/analytics";
import { getAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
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

  return NextResponse.json({
    analytics: buildAnalyticsSnapshot(activeSurvey, submissions),
  });
}

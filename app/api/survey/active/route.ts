import { NextResponse } from "next/server";

import { getActiveSurvey } from "@/lib/surveys";

export async function GET() {
  const survey = await getActiveSurvey();

  if (!survey) {
    return NextResponse.json({ message: "No active survey found." }, { status: 404 });
  }

  return NextResponse.json({ survey });
}

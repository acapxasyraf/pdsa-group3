import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const submissions = await db.submission.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      survey: true,
      answers: true,
    },
  });

  return NextResponse.json({ submissions });
}

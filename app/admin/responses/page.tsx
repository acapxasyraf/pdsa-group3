import Link from "next/link";

import { ResponsesTable } from "@/components/admin/responses-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getActiveSurvey } from "@/lib/surveys";

export default async function AdminResponsesPage() {
  await requireAdminSession();

  const activeSurvey = await getActiveSurvey();

  if (!activeSurvey) {
    return (
      <div className="space-y-4">
        <Badge variant="outline">Responses</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">No published survey yet</h2>
        <p className="text-muted-foreground">
          Publish a survey first so respondents can submit answers.
        </p>
        <Button asChild variant="outline">
          <Link href="/admin/questions">Prepare draft survey</Link>
        </Button>
      </div>
    );
  }

  const submissions = await db.submission.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      survey: {
        select: {
          title: true,
        },
      },
      answers: {
        include: {
          question: true,
        },
      },
    },
  });

  const rows = submissions.map((submission) => ({
    id: submission.id,
    respondentName: submission.respondentName,
    respondentEmail: submission.respondentEmail,
    createdAt: submission.createdAt,
    surveyTitle: submission.survey.title,
    browser: submission.browserName
      ? [submission.browserName, submission.browserVersion].filter(Boolean).join(" ")
      : "Unknown browser",
    device: [
      submission.deviceType,
      submission.osName,
    ]
      .filter(Boolean)
      .join(" · ") || "Unknown device",
    ipAddress: submission.ipAddress ?? "Unavailable",
    answersPreview: submission.answers
      .map((answer) => {
        const rawValue =
          answer.textValue ??
          answer.numberValue?.toString() ??
          (Array.isArray(answer.jsonValue)
            ? answer.jsonValue.join(", ")
            : typeof answer.jsonValue === "string"
              ? answer.jsonValue
              : "");

        return `${answer.question.label}: ${rawValue}`;
      })
      .join(" • "),
  }));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">Responses</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Respondent answers</h2>
        <p className="text-muted-foreground">
          Review participant identity details, survey version, response metadata, and submitted answers.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link href="/api/admin/export/csv">Download CSV</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/api/admin/export/xlsx">Download Excel</Link>
        </Button>
      </div>

      <ResponsesTable rows={rows} />
    </div>
  );
}

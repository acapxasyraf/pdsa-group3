import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminSession } from "@/lib/auth";
import { SurveyStatus } from "@/lib/generated/prisma";
import { db } from "@/lib/db";
import { ensureDraftSurvey, getActiveSurvey } from "@/lib/surveys";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  const [activeSurvey, draftSurvey, submissionCount] = await Promise.all([
    getActiveSurvey(),
    ensureDraftSurvey(),
    db.submission.count(),
  ]);

  const latestDraft = draftSurvey.importDrafts?.[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">Admin overview</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Survey command center</h2>
        <p className="text-muted-foreground">
          Upload questionnaire drafts, review questions, publish the active survey,
          and inspect collected responses.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active survey</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{activeSurvey?.title ?? "No survey published yet"}</p>
            <p>
              Status:{" "}
              <span className="font-medium text-foreground">
                {activeSurvey?.status ?? SurveyStatus.DRAFT}
              </span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Draft survey</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{draftSurvey.title}</p>
            <p>{draftSurvey.questions.length} drafted questions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Collected submissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{submissionCount} total responses</p>
            <p>
              Latest import: {latestDraft ? latestDraft.sourceFileName : "No DOCX uploaded"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/admin/questions">Edit questions</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/questions/upload">Upload DOCX</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/responses">View responses</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/analytics">Open analytics</Link>
        </Button>
      </div>
    </div>
  );
}

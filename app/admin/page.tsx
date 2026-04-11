import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDashboardInsights } from "@/lib/analytics";
import { requireAdminSession } from "@/lib/auth";
import { SurveyStatus } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import { ensureDraftSurvey, getActiveSurvey } from "@/lib/surveys";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  const [activeSurvey, draftSurvey, allSubmissions] = await Promise.all([
    getActiveSurvey(),
    ensureDraftSurvey(),
    db.submission.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        survey: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    }),
  ]);

  const latestDraft = draftSurvey.importDrafts?.[0] ?? null;
  const submissionCount = allSubmissions.length;
  const dashboardInsights = buildDashboardInsights(
    allSubmissions.map((submission) => ({
      id: submission.id,
      surveyId: submission.surveyId,
      respondentName: submission.respondentName,
      respondentEmail: submission.respondentEmail,
      surveyTitle: submission.survey.title,
      browserName: submission.browserName,
      browserVersion: submission.browserVersion,
      deviceType: submission.deviceType,
      ipAddress: submission.ipAddress,
      createdAt: submission.createdAt,
      answers: [],
    })),
    activeSurvey?.id ?? null,
  );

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

      <div className="space-y-3">
        <h3 className="text-xl font-semibold">Quick insights</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Responses today</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">
              {dashboardInsights.submissionsToday}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active survey responses</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">
              {dashboardInsights.activeSurveyResponses}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Unique IP addresses</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">
              {dashboardInsights.uniqueIps}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top browser</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-lg font-semibold">{dashboardInsights.topBrowser}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top device</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-lg font-semibold">{dashboardInsights.topDevice}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Latest submission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">
                {dashboardInsights.latestSubmissionAt
                  ? dashboardInsights.latestSubmissionAt.toLocaleString()
                  : "No responses yet"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xl font-semibold">Recent respondent metadata</h3>
        <div className="grid gap-4 xl:grid-cols-2">
          {dashboardInsights.recentSubmissions.map((submission) => (
            <Card key={submission.id}>
              <CardHeader>
                <CardTitle className="text-base">{submission.respondentName}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>{submission.respondentEmail}</p>
                <p>Survey: {submission.surveyTitle}</p>
                <p>Submitted: {submission.createdAt.toLocaleString()}</p>
                <p>Browser: {submission.browser}</p>
                <p>Device: {submission.device}</p>
                <p>IP: {submission.ipAddress ?? "Unavailable"}</p>
              </CardContent>
            </Card>
          ))}
          {dashboardInsights.recentSubmissions.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">No response metadata yet</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Respondent IP, browser, and device details will appear here after submissions arrive.
              </CardContent>
            </Card>
          ) : null}
        </div>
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

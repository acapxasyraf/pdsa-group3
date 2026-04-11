import Link from "next/link";

import { AnalyticsCards } from "@/components/admin/analytics-cards";
import { QuestionChart } from "@/components/admin/question-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/auth";
import { buildAnalyticsSnapshot } from "@/lib/analytics";
import { db } from "@/lib/db";
import { getActiveSurvey } from "@/lib/surveys";

export default async function AdminAnalyticsPage() {
  await requireAdminSession();

  const activeSurvey = await getActiveSurvey();

  if (!activeSurvey) {
    return (
      <div className="space-y-4">
        <Badge variant="outline">Analytics</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Analytics unavailable</h2>
        <p className="text-muted-foreground">
          Publish a survey before viewing chart summaries and completion metrics.
        </p>
        <Button asChild variant="outline">
          <Link href="/admin/questions">Prepare draft survey</Link>
        </Button>
      </div>
    );
  }

  const submissions = await db.submission.findMany({
    where: { surveyId: activeSurvey.id },
    orderBy: { createdAt: "asc" },
    include: {
      answers: true,
    },
  });

  const analytics = buildAnalyticsSnapshot(activeSurvey, submissions);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">Analytics</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Survey analytics</h2>
        <p className="text-muted-foreground">
          Monitor response volume, completion rate, and per-question distributions.
        </p>
      </div>

      <AnalyticsCards analytics={analytics} />

      <div className="grid gap-4 xl:grid-cols-2">
        {analytics.questionSummaries.map((summary) => (
          <QuestionChart key={summary.questionId} summary={summary} />
        ))}
      </div>
    </div>
  );
}

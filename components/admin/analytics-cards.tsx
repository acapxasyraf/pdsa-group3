import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsSnapshot } from "@/types/survey";

type AnalyticsCardsProps = {
  analytics: AnalyticsSnapshot;
};

export function AnalyticsCards({ analytics }: AnalyticsCardsProps) {
  const cards = [
    {
      label: "Total submissions",
      value: analytics.totalSubmissions,
    },
    {
      label: "Question count",
      value: analytics.totalQuestions,
    },
    {
      label: "Completion rate",
      value: `${analytics.completionRate.toFixed(0)}%`,
    },
    {
      label: "Latest submission",
      value: analytics.lastSubmissionAt ? format(analytics.lastSubmissionAt, "PPpp") : "No data",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader>
            <CardTitle className="text-base">{card.label}</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{card.value}</CardContent>
        </Card>
      ))}
    </div>
  );
}

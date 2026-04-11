"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsQuestionSummary } from "@/types/survey";

type QuestionChartProps = {
  summary: AnalyticsQuestionSummary;
};

export function QuestionChart({ summary }: QuestionChartProps) {
  const chartData =
    summary.options.length > 0
      ? summary.options.map((option) => ({
          name: option.label,
          count: option.count,
        }))
      : summary.numeric.map((entry) => ({
          name: String(entry.value),
          count: entry.count,
        }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{summary.label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {chartData.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--color-primary)" radius={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No chartable response distribution yet for this question.
          </p>
        )}

        {summary.textSamples.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Sample text answers</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {summary.textSamples.map((sample, index) => (
                <li key={`${summary.questionId}-${index}`} className="rounded-lg border p-3">
                  {sample}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

import "server-only";

import { QuestionType } from "@/lib/generated/prisma/client";
import type { AnalyticsSnapshot, DashboardInsights, SurveyRecord } from "@/types/survey";

type SubmissionForAnalytics = {
  id: string;
  surveyId?: string;
  respondentName: string;
  respondentEmail: string;
  surveyTitle?: string;
  ipAddress?: string | null;
  browserName?: string | null;
  browserVersion?: string | null;
  deviceType?: string | null;
  createdAt: Date;
  answers: Array<{
    questionId: string;
    textValue: string | null;
    numberValue: number | null;
    jsonValue: unknown;
  }>;
};

export function buildAnalyticsSnapshot(
  survey: SurveyRecord,
  submissions: SubmissionForAnalytics[],
): AnalyticsSnapshot {
  const questionSummaries = survey.questions.map((question) => {
    const relevantAnswers = submissions
      .flatMap((submission) => submission.answers)
      .filter((answer) => answer.questionId === question.id);

    const optionCounts = new Map<string, number>();
    const numericCounts = new Map<number, number>();
    const textSamples: string[] = [];

    for (const answer of relevantAnswers) {
      if (question.type === QuestionType.NUMERIC_SCALE && typeof answer.numberValue === "number") {
        numericCounts.set(
          answer.numberValue,
          (numericCounts.get(answer.numberValue) ?? 0) + 1,
        );
      }

      if (
        (question.type === QuestionType.SINGLE_CHOICE ||
          question.type === QuestionType.DROPDOWN ||
          question.type === QuestionType.MULTIPLE_CHOICE) &&
        answer.jsonValue
      ) {
        const values = Array.isArray(answer.jsonValue)
          ? answer.jsonValue
          : [answer.jsonValue];

        for (const value of values) {
          if (typeof value === "string") {
            optionCounts.set(value, (optionCounts.get(value) ?? 0) + 1);
          }
        }
      }

      if (
        (question.type === QuestionType.SHORT_TEXT ||
          question.type === QuestionType.PARAGRAPH) &&
        typeof answer.textValue === "string" &&
        answer.textValue.trim()
      ) {
        textSamples.push(answer.textValue.trim());
      }
    }

    return {
      questionId: question.id,
      label: question.label,
      type: question.type,
      totalAnswers: relevantAnswers.length,
      options: question.options.map((option) => ({
        label: option.label,
        value: option.value,
        count: optionCounts.get(option.value) ?? optionCounts.get(option.label) ?? 0,
      })),
      numeric: [...numericCounts.entries()]
        .sort((left, right) => left[0] - right[0])
        .map(([value, count]) => ({ value, count })),
      textSamples: textSamples.slice(0, 5),
    };
  });

  return {
    surveyTitle: survey.title,
    totalSubmissions: submissions.length,
    totalQuestions: survey.questions.length,
    completionRate:
      survey.questions.length === 0
        ? 0
        : Number(
            (
              questionSummaries.reduce((total, summary) => total + summary.totalAnswers, 0) /
              (survey.questions.length * Math.max(submissions.length, 1))
            ).toFixed(2),
          ) * 100,
    lastSubmissionAt: submissions.at(-1)?.createdAt ?? null,
    questionSummaries,
  };
}

function getTopLabel(entries: Array<string | null | undefined>, fallback: string) {
  const counts = new Map<string, number>();

  for (const entry of entries) {
    const normalizedEntry = entry?.trim();

    if (!normalizedEntry) {
      continue;
    }

    counts.set(normalizedEntry, (counts.get(normalizedEntry) ?? 0) + 1);
  }

  const topEntry = [...counts.entries()].sort((left, right) => right[1] - left[1])[0];

  return topEntry ? `${topEntry[0]} (${topEntry[1]})` : fallback;
}

export function buildDashboardInsights(
  submissions: SubmissionForAnalytics[],
  activeSurveyId: string | null,
): DashboardInsights {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return {
    totalSubmissions: submissions.length,
    submissionsToday: submissions.filter((submission) => submission.createdAt >= today).length,
    activeSurveyResponses: activeSurveyId
      ? submissions.filter((submission) => submission.surveyId === activeSurveyId).length
      : 0,
    topBrowser: getTopLabel(
      submissions.map((submission) =>
        submission.browserName
          ? [submission.browserName, submission.browserVersion].filter(Boolean).join(" ")
          : null,
      ),
      "No browser data",
    ),
    topDevice: getTopLabel(
      submissions.map((submission) => submission.deviceType),
      "No device data",
    ),
    uniqueIps: new Set(
      submissions.map((submission) => submission.ipAddress).filter(Boolean),
    ).size,
    latestSubmissionAt: submissions[0]?.createdAt ?? null,
    recentSubmissions: submissions.slice(0, 5).map((submission) => ({
      id: submission.id,
      respondentName: submission.respondentName,
      respondentEmail: submission.respondentEmail,
      surveyTitle: submission.surveyTitle ?? "Untitled survey",
      createdAt: submission.createdAt,
      browser: submission.browserName
        ? [submission.browserName, submission.browserVersion].filter(Boolean).join(" ")
        : "Unknown browser",
      device: submission.deviceType ?? "Unknown device",
      ipAddress: submission.ipAddress ?? null,
    })),
  };
}

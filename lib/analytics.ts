import "server-only";

import { QuestionType } from "@/lib/generated/prisma";
import type { AnalyticsSnapshot, SurveyRecord } from "@/types/survey";

type SubmissionForAnalytics = {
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

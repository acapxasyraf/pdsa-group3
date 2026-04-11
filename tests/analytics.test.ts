import { describe, expect, it } from "vitest";

import { buildAnalyticsSnapshot } from "@/lib/analytics";

describe("buildAnalyticsSnapshot", () => {
  it("aggregates counts for choice questions", () => {
    const snapshot = buildAnalyticsSnapshot(
      {
        id: "survey_1",
        title: "PSDA Survey",
        description: null,
        status: "PUBLISHED",
        isActive: true,
        createdAt: new Date("2026-01-01"),
        updatedAt: new Date("2026-01-01"),
        questions: [
          {
            id: "question_1",
            position: 1,
            label: "Preferred tool",
            description: null,
            type: "SINGLE_CHOICE",
            required: true,
            config: null,
            options: [
              { id: "opt_1", label: "Python", value: "Python", position: 1 },
              { id: "opt_2", label: "R", value: "R", position: 2 },
            ],
          },
        ],
      },
      [
        {
          createdAt: new Date("2026-01-02"),
          answers: [
            {
              questionId: "question_1",
              textValue: "Python",
              numberValue: null,
              jsonValue: "Python",
            },
          ],
        },
        {
          createdAt: new Date("2026-01-03"),
          answers: [
            {
              questionId: "question_1",
              textValue: "R",
              numberValue: null,
              jsonValue: "R",
            },
          ],
        },
      ],
    );

    expect(snapshot.totalSubmissions).toBe(2);
    expect(snapshot.questionSummaries[0].options).toEqual([
      { label: "Python", value: "Python", count: 1 },
      { label: "R", value: "R", count: 1 },
    ]);
  });
});

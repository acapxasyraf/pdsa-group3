import { describe, expect, it } from "vitest";

import { submissionSchema } from "@/lib/validators/submission";

describe("submissionSchema", () => {
  it("accepts a valid payload", () => {
    const result = submissionSchema.safeParse({
      surveyId: "survey_123",
      respondentName: "Alice Tan",
      respondentEmail: "alice@example.com",
      answers: [
        {
          questionId: "question_1",
          value: "Year 3",
        },
        {
          questionId: "question_2",
          value: ["Python", "R"],
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid respondent email", () => {
    const result = submissionSchema.safeParse({
      surveyId: "survey_123",
      respondentName: "Alice Tan",
      respondentEmail: "not-an-email",
      answers: [
        {
          questionId: "question_1",
          value: "Year 3",
        },
      ],
    });

    expect(result.success).toBe(false);
  });
});

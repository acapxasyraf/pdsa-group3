import { z } from "zod";

export const submissionSchema = z.object({
  surveyId: z.string().min(1, "Survey id is required."),
  respondentName: z.string().min(2, "Name is required."),
  respondentEmail: z.email("Enter a valid email address."),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1, "Question id is required."),
        value: z.union([
          z.string(),
          z.number(),
          z.array(z.string()),
        ]),
      }),
    )
    .min(1, "At least one answer is required."),
});

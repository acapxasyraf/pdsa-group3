import { QuestionType } from "@/lib/generated/prisma/client";
import { z } from "zod";

const optionSchema = z.object({
  label: z.string().min(1, "Option label is required."),
  value: z.string().min(1, "Option value is required."),
});

const configSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  placeholder: z.string().optional(),
});

export const questionEditorSchema = z.object({
  surveyId: z.string().min(1, "Survey id is required."),
  editorMode: z.enum(["draft", "published"]).default("draft"),
  title: z.string().min(1, "Survey title is required."),
  description: z.string().trim().optional().nullable(),
  questions: z
    .array(
      z.object({
        id: z.string().optional(),
        position: z.number().int().min(1),
        label: z.string().min(1, "Question label is required."),
        description: z.string().trim().optional().nullable(),
        type: z.enum(QuestionType),
        required: z.boolean().default(false),
        options: z.array(optionSchema).default([]),
        config: configSchema.nullish(),
      }),
    )
    .min(1, "At least one question is required."),
});

export const publishSurveySchema = z.object({
  surveyId: z.string().min(1, "Survey id is required."),
});

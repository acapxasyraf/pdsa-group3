import "server-only";

import { ImportDraftStatus, SurveyStatus } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import type { DraftImportItem, ImportDraftRecord, SurveyQuestionConfig, SurveyRecord } from "@/types/survey";

function mapSurveyRecord(
  survey: Record<string, unknown> & {
    questions: Array<Record<string, unknown>>;
    importDrafts?: Array<Record<string, unknown>>;
  },
): SurveyRecord & { importDrafts?: ImportDraftRecord[] } {
  return {
    ...(survey as SurveyRecord),
    questions: survey.questions.map((question) => ({
      ...(question as SurveyRecord["questions"][number]),
      config:
        question.config && typeof question.config === "object"
          ? (question.config as SurveyQuestionConfig)
          : null,
    })),
    importDrafts: survey.importDrafts?.map((draft) => ({
      ...(draft as ImportDraftRecord),
      items: Array.isArray(draft.items) ? (draft.items as DraftImportItem[]) : [],
    })),
  };
}

export async function ensureDraftSurvey() {
  const existingDraft = await db.survey.findFirst({
    where: { status: SurveyStatus.DRAFT },
    include: {
      questions: {
        include: {
          options: {
            orderBy: { position: "asc" },
          },
        },
        orderBy: { position: "asc" },
      },
      importDrafts: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (existingDraft) {
    return mapSurveyRecord(existingDraft);
  }

  const createdDraft = await db.survey.create({
    data: {
      title: "PSDA Draft Survey",
      description: "Draft survey before publishing.",
      status: SurveyStatus.DRAFT,
      isActive: false,
    },
    include: {
      questions: {
        include: {
          options: {
            orderBy: { position: "asc" },
          },
        },
        orderBy: { position: "asc" },
      },
      importDrafts: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return mapSurveyRecord(createdDraft);
}

export async function getActiveSurvey() {
  const survey = await db.survey.findFirst({
    where: {
      isActive: true,
      status: SurveyStatus.PUBLISHED,
    },
    include: {
      questions: {
        include: {
          options: {
            orderBy: { position: "asc" },
          },
        },
        orderBy: { position: "asc" },
      },
    },
  });

  return survey ? mapSurveyRecord(survey) : null;
}

export async function getSurveyById(surveyId: string) {
  const survey = await db.survey.findUnique({
    where: { id: surveyId },
    include: {
      questions: {
        include: {
          options: {
            orderBy: { position: "asc" },
          },
        },
        orderBy: { position: "asc" },
      },
      importDrafts: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return survey ? mapSurveyRecord(survey) : null;
}

export async function getLatestImportDraft(surveyId: string) {
  const draft = await db.questionImportDraft.findFirst({
    where: { surveyId, status: ImportDraftStatus.DRAFT },
    orderBy: { createdAt: "desc" },
  });

  if (!draft) {
    return null;
  }

  return {
    ...draft,
    items: Array.isArray(draft.items) ? (draft.items as DraftImportItem[]) : [],
  };
}

import type { ImportDraftStatus, QuestionType, SurveyStatus } from "@/lib/generated/prisma/client";

export type SurveyQuestionConfig = {
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
};

export type SurveyQuestionOption = {
  id: string;
  label: string;
  value: string;
  position: number;
};

export type SurveyQuestion = {
  id: string;
  position: number;
  label: string;
  description: string | null;
  type: QuestionType;
  required: boolean;
  config: SurveyQuestionConfig | null;
  options: SurveyQuestionOption[];
};

export type SurveyRecord = {
  id: string;
  title: string;
  description: string | null;
  status: SurveyStatus;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  questions: SurveyQuestion[];
};

export type DraftImportItem = {
  prompt: string;
  description?: string;
  type: QuestionType;
  required?: boolean;
  options?: string[];
  config?: SurveyQuestionConfig;
};

export type ImportDraftRecord = {
  id: string;
  sourceFileName: string;
  rawText: string;
  status: ImportDraftStatus;
  items: DraftImportItem[];
  createdAt: Date;
};

export type SubmissionAnswerValue = string | number | string[];

export type SubmissionPayload = {
  surveyId: string;
  respondentName: string;
  respondentEmail: string;
  answers: Array<{
    questionId: string;
    value: SubmissionAnswerValue;
  }>;
};

export type SubmissionMetadata = {
  ipAddress: string | null;
  userAgent: string | null;
  browserName: string | null;
  browserVersion: string | null;
  deviceType: string | null;
  deviceVendor: string | null;
  deviceModel: string | null;
  osName: string | null;
  osVersion: string | null;
};

export type AnalyticsQuestionSummary = {
  questionId: string;
  label: string;
  type: QuestionType;
  totalAnswers: number;
  options: Array<{
    label: string;
    value: string;
    count: number;
  }>;
  numeric: Array<{
    value: number;
    count: number;
  }>;
  textSamples: string[];
};

export type AnalyticsSnapshot = {
  surveyTitle: string;
  totalSubmissions: number;
  totalQuestions: number;
  completionRate: number;
  lastSubmissionAt: Date | null;
  questionSummaries: AnalyticsQuestionSummary[];
};

export type DashboardInsights = {
  totalSubmissions: number;
  submissionsToday: number;
  activeSurveyResponses: number;
  topBrowser: string;
  topDevice: string;
  uniqueIps: number;
  latestSubmissionAt: Date | null;
  recentSubmissions: Array<{
    id: string;
    respondentName: string;
    respondentEmail: string;
    surveyTitle: string;
    createdAt: Date;
    browser: string;
    device: string;
    ipAddress: string | null;
  }>;
};

export type ExportRow = {
  respondentName: string;
  respondentEmail: string;
  submittedAt: string;
  ipAddress: string;
  browser: string;
  device: string;
  operatingSystem: string;
  [questionLabel: string]: string;
};

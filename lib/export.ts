import "server-only";

import Papa from "papaparse";
import * as XLSX from "xlsx";

import type { ExportRow, SurveyRecord } from "@/types/survey";

type SubmissionForExport = {
  respondentName: string;
  respondentEmail: string;
  ipAddress: string | null;
  browserName: string | null;
  browserVersion: string | null;
  deviceType: string | null;
  osName: string | null;
  createdAt: Date;
  answers: Array<{
    questionId: string;
    textValue: string | null;
    numberValue: number | null;
    jsonValue: unknown;
  }>;
};

function normalizeAnswerValue(answer: SubmissionForExport["answers"][number]) {
  if (typeof answer.textValue === "string") {
    return answer.textValue;
  }

  if (typeof answer.numberValue === "number") {
    return String(answer.numberValue);
  }

  if (Array.isArray(answer.jsonValue)) {
    return answer.jsonValue.join(", ");
  }

  if (typeof answer.jsonValue === "string") {
    return answer.jsonValue;
  }

  return "";
}

function buildRows(survey: SurveyRecord, submissions: SubmissionForExport[]) {
  const rows: ExportRow[] = [];

  for (const submission of submissions) {
    const row: ExportRow = {
      respondentName: submission.respondentName,
      respondentEmail: submission.respondentEmail,
      submittedAt: submission.createdAt.toISOString(),
      ipAddress: submission.ipAddress ?? "",
      browser: submission.browserName
        ? [submission.browserName, submission.browserVersion].filter(Boolean).join(" ")
        : "",
      device: submission.deviceType ?? "",
      operatingSystem: submission.osName ?? "",
    };

    for (const question of survey.questions) {
      const answer = submission.answers.find(
        (entry) => entry.questionId === question.id,
      );

      row[question.label] = answer ? normalizeAnswerValue(answer) : "";
    }

    rows.push(row);
  }

  return rows;
}

export function createCsvExport(survey: SurveyRecord, submissions: SubmissionForExport[]) {
  const rows = buildRows(survey, submissions);
  return Papa.unparse(rows);
}

export function createWorkbook(survey: SurveyRecord, submissions: SubmissionForExport[]) {
  const rows = buildRows(survey, submissions);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");

  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}

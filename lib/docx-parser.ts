import "server-only";

import mammoth from "mammoth";

import { QuestionType } from "@/lib/generated/prisma/client";
import type { DraftImportItem } from "@/types/survey";

const questionLinePattern = /^(\d+[\).\s-]+)(.+)$/i;
const optionLinePattern = /^((\(?[a-z]+\)?[\).\s-]+)|([-*•]\s+))(.+)$/i;

function cleanLine(line: string) {
  return line.replace(/\s+/g, " ").trim();
}

function inferQuestionType(prompt: string, options: string[]) {
  const normalizedPrompt = prompt.toLowerCase();

  if (normalizedPrompt.includes("dropdown")) {
    return QuestionType.DROPDOWN;
  }

  if (normalizedPrompt.includes("rate") || normalizedPrompt.includes("scale")) {
    return QuestionType.NUMERIC_SCALE;
  }

  if (options.length >= 2) {
    if (
      normalizedPrompt.includes("select all") ||
      normalizedPrompt.includes("choose all") ||
      normalizedPrompt.includes("more than one")
    ) {
      return QuestionType.MULTIPLE_CHOICE;
    }

    return QuestionType.SINGLE_CHOICE;
  }

  if (normalizedPrompt.includes("describe") || normalizedPrompt.includes("why")) {
    return QuestionType.PARAGRAPH;
  }

  return QuestionType.SHORT_TEXT;
}

function extractItemsFromText(text: string) {
  const lines = text
    .split("\n")
    .map(cleanLine)
    .filter(Boolean);
  const items: DraftImportItem[] = [];
  let current: DraftImportItem | null = null;

  for (const line of lines) {
    const questionMatch = line.match(questionLinePattern);

    const questionText = questionMatch?.[2]?.trim();

    if (questionText) {
      if (current) {
        current.type = inferQuestionType(current.prompt, current.options ?? []);
        items.push(current);
      }

      current = {
        prompt: questionText,
        options: [],
        type: QuestionType.SHORT_TEXT,
      };
      continue;
    }

    const optionMatch = line.match(optionLinePattern);

    const optionText = optionMatch?.[4]?.trim();

    if (optionText && current) {
      current.options ??= [];
      current.options.push(optionText);
      continue;
    }

    if (current) {
      current.description = [current.description, line].filter(Boolean).join(" ");
    }
  }

  if (current) {
    current.type = inferQuestionType(current.prompt, current.options ?? []);
    items.push(current);
  }

  return items.map((item, index) => ({
    ...item,
    prompt: item.prompt || `Question ${index + 1}`,
    options: item.options?.filter(Boolean),
  }));
}

export async function parseDocxFile(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const { value } = await mammoth.extractRawText({ buffer });
  const rawText = value.replace(/\r/g, "").trim();

  return {
    rawText,
    items: extractItemsFromText(rawText),
  };
}

export function parseDraftItemsFromText(text: string) {
  return extractItemsFromText(text);
}

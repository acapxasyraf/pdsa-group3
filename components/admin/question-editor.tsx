"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { DraftImportItem, SurveyQuestion } from "@/types/survey";

type QuestionTypeValue =
  | "SHORT_TEXT"
  | "PARAGRAPH"
  | "SINGLE_CHOICE"
  | "MULTIPLE_CHOICE"
  | "DROPDOWN"
  | "NUMERIC_SCALE";

type EditableQuestion = {
  id?: string;
  position: number;
  label: string;
  description: string;
  type: QuestionTypeValue;
  required: boolean;
  optionsText: string;
  min?: number;
  max?: number;
};

type QuestionEditorProps = {
  surveyId: string;
  editorMode?: "draft" | "published";
  editorTitle?: string;
  saveButtonLabel?: string;
  initialTitle: string;
  initialDescription: string | null;
  initialQuestions: SurveyQuestion[];
  importItems?: DraftImportItem[];
  publishDisabled?: boolean;
};

const typeOptions = [
  "SHORT_TEXT",
  "PARAGRAPH",
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
  "DROPDOWN",
  "NUMERIC_SCALE",
];

function normalizeQuestion(question: SurveyQuestion): EditableQuestion {
  return {
    id: question.id,
    position: question.position,
    label: question.label,
    description: question.description ?? "",
    type: question.type,
    required: question.required,
    optionsText: question.options.map((option) => option.label).join("\n"),
    min: question.config?.min,
    max: question.config?.max,
  };
}

function normalizeImportItem(item: DraftImportItem, index: number): EditableQuestion {
  return {
    position: index + 1,
    label: item.prompt,
    description: item.description ?? "",
    type: item.type,
    required: Boolean(item.required),
    optionsText: item.options?.join("\n") ?? "",
    min: item.config?.min,
    max: item.config?.max,
  };
}

export function QuestionEditor({
  surveyId,
  editorMode = "draft",
  editorTitle = "Draft survey details",
  saveButtonLabel = "Save draft",
  initialTitle,
  initialDescription,
  initialQuestions,
  importItems = [],
  publishDisabled = false,
}: QuestionEditorProps) {
  const router = useRouter();
  const fallbackQuestions = useMemo(
    () =>
      importItems.length > 0
        ? importItems.map(normalizeImportItem)
        : initialQuestions.map(normalizeQuestion),
    [importItems, initialQuestions],
  );

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [questions, setQuestions] = useState<EditableQuestion[]>(
    fallbackQuestions.length > 0
      ? fallbackQuestions
      : [
          {
            position: 1,
            label: "",
            description: "",
            type: "SHORT_TEXT",
            required: true,
            optionsText: "",
          },
        ],
  );
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  function updateQuestion(index: number, patch: Partial<EditableQuestion>) {
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...patch } : question,
      ),
    );
  }

  function addQuestion() {
    setQuestions((current) => [
      ...current,
      {
        position: current.length + 1,
        label: "",
        description: "",
        type: "SHORT_TEXT",
        required: false,
        optionsText: "",
      },
    ]);
  }

  function removeQuestion(index: number) {
    setQuestions((current) =>
      current
        .filter((_, questionIndex) => questionIndex !== index)
        .map((question, questionIndex) => ({
          ...question,
          position: questionIndex + 1,
        })),
    );
  }

  async function saveDraft() {
    setIsSaving(true);
    setMessage(null);

    const payload = {
      surveyId,
      editorMode,
      title,
      description,
      questions: questions.map((question, index) => ({
        id: question.id,
        position: index + 1,
        label: question.label,
        description: question.description,
        type: question.type,
        required: question.required,
        options: question.optionsText
          .split("\n")
          .map((option) => option.trim())
          .filter(Boolean)
          .map((option) => ({ label: option, value: option })),
        config:
          question.type === "NUMERIC_SCALE"
            ? {
                min: question.min ?? 1,
                max: question.max ?? 5,
              }
            : undefined,
      })),
    };

    try {
      const response = await fetch("/api/admin/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(data.message ?? "Unable to save the draft.");
        return false;
      }

      setMessage(
        editorMode === "published"
          ? "Published survey updated."
          : "Draft survey saved.",
      );
      router.refresh();
      return true;
    } catch {
      setMessage("Unable to save the draft.");
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function publishDraft() {
    setIsPublishing(true);
    setMessage(null);

    const saved = await saveDraft();

    if (!saved) {
      setIsPublishing(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ surveyId }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(data.message ?? "Unable to publish the survey.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setMessage("Unable to publish the survey.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{editorTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="survey-title">Survey title</Label>
            <Input
              id="survey-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="survey-description">Survey description</Label>
            <Textarea
              id="survey-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Explain the purpose of this questionnaire."
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {questions.map((question, index) => (
          <Card key={question.id ?? `${question.position}-${index}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <CardTitle className="text-base">Question {index + 1}</CardTitle>
              <Button
                type="button"
                variant="ghost"
                onClick={() => removeQuestion(index)}
                disabled={questions.length === 1}
              >
                Remove
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Input
                  value={question.label}
                  onChange={(event) => updateQuestion(index, { label: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={question.description}
                  onChange={(event) =>
                    updateQuestion(index, { description: event.target.value })
                  }
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Question type</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={question.type}
                    onChange={(event) =>
                      updateQuestion(index, {
                        type: event.target.value as QuestionTypeValue,
                      })
                    }
                  >
                    {typeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-3 rounded-md border border-input px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={question.required}
                    onChange={(event) =>
                      updateQuestion(index, { required: event.target.checked })
                    }
                  />
                  Required question
                </label>
              </div>

              {(question.type === "SINGLE_CHOICE" ||
                question.type === "MULTIPLE_CHOICE" ||
                question.type === "DROPDOWN") && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  <Textarea
                    value={question.optionsText}
                    onChange={(event) =>
                      updateQuestion(index, { optionsText: event.target.value })
                    }
                    placeholder={"One option per line"}
                  />
                </div>
              )}

              {question.type === "NUMERIC_SCALE" && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Minimum value</Label>
                    <Input
                      type="number"
                      value={question.min ?? 1}
                      onChange={(event) =>
                        updateQuestion(index, { min: Number(event.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Maximum value</Label>
                    <Input
                      type="number"
                      value={question.max ?? 5}
                      onChange={(event) =>
                        updateQuestion(index, { max: Number(event.target.value) })
                      }
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {message ? (
        <p className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
          {message}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={addQuestion}>
          Add question
        </Button>
        <Button type="button" onClick={saveDraft} disabled={isSaving || isPublishing}>
          {isSaving ? "Saving..." : saveButtonLabel}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={publishDraft}
          disabled={publishDisabled || isSaving || isPublishing}
        >
          {isPublishing ? "Publishing..." : "Publish survey"}
        </Button>
      </div>
    </div>
  );
}

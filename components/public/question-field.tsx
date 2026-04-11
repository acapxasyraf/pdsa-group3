"use client";

import { Check, ChevronDown, Circle, Square } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { SubmissionAnswerValue, SurveyQuestion } from "@/types/survey";

type QuestionFieldProps = {
  question: SurveyQuestion;
  value: SubmissionAnswerValue | undefined;
  onChange: (value: SubmissionAnswerValue) => void;
  error?: string;
};

export function QuestionField({
  question,
  value,
  onChange,
  error,
}: QuestionFieldProps) {
  const fieldId = `question-${question.id}`;

  const helperText =
    question.type === "MULTIPLE_CHOICE"
      ? "Select all answers that apply."
      : question.type === "SINGLE_CHOICE" || question.type === "DROPDOWN"
        ? "Select one answer."
        : question.type === "NUMERIC_SCALE"
          ? "Choose the number that best matches your experience."
          : "Type your answer clearly.";

  if (question.type === "PARAGRAPH") {
    return (
      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor={fieldId} className="text-base leading-7">
            {question.label}
          </Label>
          <p className="text-sm text-muted-foreground">{helperText}</p>
        </div>
        <Textarea
          id={fieldId}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={question.config?.placeholder ?? "Enter your answer"}
          className={cn(
            "min-h-32 rounded-2xl border-border/70 bg-white px-4 py-3 text-base transition-all duration-300 focus-visible:ring-4",
            error && "border-destructive",
          )}
        />
        {question.description ? (
          <p className="text-sm leading-6 text-muted-foreground">{question.description}</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "SINGLE_CHOICE") {
    return (
      <div className="space-y-3">
        <div className="space-y-1">
          <Label className="text-base leading-7">{question.label}</Label>
          <p className="text-sm text-muted-foreground">{helperText}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {question.options.map((option) => {
            const checked = value === option.value;

            return (
              <label
                key={option.id}
                className={cn(
                  "group relative flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border bg-white px-4 py-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:shadow-md",
                  checked
                    ? "border-primary bg-primary/8 shadow-md ring-2 ring-primary/10"
                    : "border-border/70",
                )}
              >
                <input
                  type="radio"
                  name={fieldId}
                  value={option.value}
                  checked={checked}
                  onChange={() => onChange(option.value)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                    checked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-transparent group-hover:border-primary/50",
                  )}
                >
                  {checked ? <Check className="size-3.5" /> : <Circle className="size-3" />}
                </span>
                <span className="text-sm font-medium leading-6 text-foreground">
                  {option.label}
                </span>
              </label>
            );
          })}
        </div>
        {question.description ? (
          <p className="text-sm leading-6 text-muted-foreground">{question.description}</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "DROPDOWN") {
    return (
      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor={fieldId} className="text-base leading-7">
            {question.label}
          </Label>
          <p className="text-sm text-muted-foreground">{helperText}</p>
        </div>
        <div className="relative">
          <select
            id={fieldId}
            value={typeof value === "string" ? value : ""}
            onChange={(event) => onChange(event.target.value)}
            className={cn(
              "flex h-13 w-full appearance-none rounded-2xl border border-border/70 bg-white px-4 pr-11 text-base shadow-sm transition-all duration-300 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10",
              error && "border-destructive",
            )}
          >
            <option value="">Select an option</option>
            {question.options.map((option) => (
              <option key={option.id} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {question.description ? (
          <p className="text-sm leading-6 text-muted-foreground">{question.description}</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "MULTIPLE_CHOICE") {
    const selectedValues = Array.isArray(value) ? value : [];

    return (
      <div className="space-y-3">
        <div className="space-y-1">
          <Label className="text-base leading-7">{question.label}</Label>
          <p className="text-sm text-muted-foreground">{helperText}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {question.options.map((option) => {
            const checked = selectedValues.includes(option.value);

            return (
              <label
                key={option.id}
                className={cn(
                  "group relative flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border bg-white px-4 py-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:shadow-md",
                  checked
                    ? "border-primary bg-primary/8 shadow-md ring-2 ring-primary/10"
                    : "border-border/70",
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => {
                    if (event.target.checked) {
                      onChange([...selectedValues, option.value]);
                      return;
                    }

                    onChange(selectedValues.filter((entry) => entry !== option.value));
                  }}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-md border transition-all duration-300",
                    checked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-transparent group-hover:border-primary/50",
                  )}
                >
                  {checked ? <Check className="size-3.5" /> : <Square className="size-3" />}
                </span>
                <span className="text-sm font-medium leading-6 text-foreground">
                  {option.label}
                </span>
              </label>
            );
          })}
        </div>
        {question.description ? (
          <p className="text-sm leading-6 text-muted-foreground">{question.description}</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "NUMERIC_SCALE") {
    const min = question.config?.min ?? 1;
    const max = question.config?.max ?? 5;
    const values = Array.from({ length: max - min + 1 }, (_, index) => min + index);

    return (
      <div className="space-y-3">
        <div className="space-y-1">
          <Label className="text-base leading-7">{question.label}</Label>
          <p className="text-sm text-muted-foreground">{helperText}</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span>Very dissatisfied</span>
            <span>Very satisfied</span>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {values.map((entry) => {
            const checked = value === entry;

            return (
              <button
                key={entry}
                type="button"
                className={cn(
                  "rounded-2xl border px-3 py-3 text-base font-semibold shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:shadow-md",
                  checked
                    ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/10"
                    : "border-border/70 bg-white",
                )}
                onClick={() => onChange(entry)}
              >
                {entry}
              </button>
            );
          })}
        </div>
        </div>
        {question.description ? (
          <p className="text-sm leading-6 text-muted-foreground">{question.description}</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor={fieldId} className="text-base leading-7">
          {question.label}
        </Label>
        <p className="text-sm text-muted-foreground">{helperText}</p>
      </div>
      <Input
        id={fieldId}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={question.config?.placeholder ?? "Enter your answer"}
        className={cn(
          "h-13 rounded-2xl border-border/70 bg-white px-4 text-base transition-all duration-300 focus-visible:ring-4",
          error && "border-destructive",
        )}
      />
      {question.description ? (
        <p className="text-sm leading-6 text-muted-foreground">{question.description}</p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

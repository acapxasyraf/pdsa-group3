"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock3, Sparkles } from "lucide-react";

import { SubmissionSuccess } from "@/components/public/submission-success";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { submissionSchema } from "@/lib/validators/submission";
import type { SubmissionAnswerValue, SurveyRecord } from "@/types/survey";

import { QuestionField } from "./question-field";

type RespondentFormProps = {
  survey: SurveyRecord;
};

type FormErrors = Record<string, string>;
type SurveySection = {
  id: string;
  label: string;
  title: string;
  hint: string | null;
  questions: SurveyRecord["questions"];
};

function parseSectionMeta(description: string | null) {
  if (!description) {
    return {
      sectionLabel: null,
      sectionTitle: null,
      questionDescription: null,
    };
  }

  const match = description.match(
    /^Section\s+([A-Z]):\s*([^·|-]+?)(?:\s*[·|-]\s*(.+))?$/i,
  );

  if (!match) {
    return {
      sectionLabel: null,
      sectionTitle: null,
      questionDescription: description,
    };
  }

  return {
    sectionLabel: `Section ${match[1]}`,
    sectionTitle: match[2].trim(),
    questionDescription: match[3]?.trim() ?? null,
  };
}

function isAnswered(value: SubmissionAnswerValue | undefined) {
  return !(
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function RespondentForm({ survey }: RespondentFormProps) {
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [answers, setAnswers] = useState<Record<string, SubmissionAnswerValue>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const orderedQuestions = useMemo(
    () => [...survey.questions].sort((left, right) => left.position - right.position),
    [survey.questions],
  );

  const sections = useMemo(() => {
    const groupedSections: SurveySection[] = [];
    let currentSection: SurveySection | null = null;

    for (const question of orderedQuestions) {
      const sectionMeta = parseSectionMeta(question.description);
      const normalizedQuestion = {
        ...question,
        description: sectionMeta.questionDescription,
      };

      if (sectionMeta.sectionLabel && sectionMeta.sectionTitle) {
        currentSection = {
          id: sectionMeta.sectionLabel.toLowerCase().replace(/\s+/g, "-"),
          label: sectionMeta.sectionLabel,
          title: sectionMeta.sectionTitle,
          hint: null,
          questions: [normalizedQuestion],
        };
        groupedSections.push(currentSection);
        continue;
      }

      if (!currentSection) {
        currentSection = {
          id: "questionnaire",
          label: "Questionnaire",
          title: "Survey questions",
          hint: null,
          questions: [],
        };
        groupedSections.push(currentSection);
      }

      currentSection.questions.push(normalizedQuestion);
    }

    return groupedSections;
  }, [orderedQuestions]);

  const totalRequiredFields = 2 + orderedQuestions.filter((question) => question.required).length;
  const answeredRequiredFields =
    (respondentName.trim() ? 1 : 0) +
    (respondentEmail.trim() ? 1 : 0) +
    orderedQuestions.filter(
      (question) => question.required && isAnswered(answers[question.id]),
    ).length;
  const progressPercentage =
    totalRequiredFields === 0
      ? 0
      : Math.min(
          100,
          Math.round((answeredRequiredFields / totalRequiredFields) * 100),
        );

  function validateLocally() {
    const nextErrors: FormErrors = {};

    if (!respondentName.trim()) {
      nextErrors.respondentName = "Name is required.";
    }

    if (!respondentEmail.trim()) {
      nextErrors.respondentEmail = "Email is required.";
    }

    for (const question of orderedQuestions) {
      if (!question.required) {
        continue;
      }

      const answer = answers[question.id];

      if (
        answer === undefined ||
        answer === "" ||
        (Array.isArray(answer) && answer.length === 0)
      ) {
        nextErrors[question.id] = "This question is required.";
      }
    }

    return nextErrors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerMessage(null);

    const nextErrors = validateLocally();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstErrorKey = Object.keys(nextErrors)[0];
      requestAnimationFrame(() => {
        fieldRefs.current[firstErrorKey]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
      return;
    }

    const payload = {
      surveyId: survey.id,
      respondentName,
      respondentEmail,
      answers: orderedQuestions.map((question) => ({
        questionId: question.id,
        value:
          answers[question.id] ??
          (question.type === "MULTIPLE_CHOICE" ? [] : ""),
      })),
    };

    const parsedPayload = submissionSchema.safeParse(payload);

    if (!parsedPayload.success) {
      setServerMessage("Please review the form fields and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsedPayload.data),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setServerMessage(data.message ?? "Unable to submit the form.");
        return;
      }

      setErrors({});
      setServerMessage(null);
      setIsSubmitted(true);
    } catch {
      setServerMessage("Something went wrong while submitting your response.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return <SubmissionSuccess />;
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-slate-200 bg-white shadow-lg">
        <CardHeader className="space-y-5">
          <div className="space-y-1">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
              Live questionnaire
            </p>
            <p className="text-sm text-slate-500">
              {orderedQuestions.length} questions in a clean one-page flow
            </p>
          </div>
          <div className="space-y-3">
            <CardTitle className="text-2xl leading-tight sm:text-3xl">
              {survey.title}
            </CardTitle>
            <CardDescription className="max-w-3xl text-base leading-7 text-muted-foreground">
              {survey.description ?? "Please complete the form below."}
            </CardDescription>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                <CheckCircle2 className="size-4 text-primary" />
                Completion progress
              </div>
              <p className="text-2xl font-semibold">{progressPercentage}%</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                <Clock3 className="size-4 text-primary" />
                Estimated time
              </div>
              <p className="text-2xl font-semibold">4–6 min</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                <Sparkles className="size-4 text-primary" />
                Completion tip
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                Read each section title first and answer from top to bottom for the
                smoothest experience.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm font-medium">
              <span>
                Required fields completed: {answeredRequiredFields}/{totalRequiredFields}
              </span>
              <span>{progressPercentage}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </CardHeader>
      </Card>

      <form className="space-y-8" onSubmit={handleSubmit}>
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl">Respondent details</CardTitle>
                <CardDescription className="mt-1 text-sm leading-6">
                  Please fill in your personal details before answering the survey questions.
                </CardDescription>
              </div>
              <p className="text-sm font-medium text-slate-500">Required details</p>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div
              ref={(node) => {
                fieldRefs.current.respondentName = node;
              }}
              className={cn(
                "space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-all duration-300",
                errors.respondentName && "border-destructive/60 ring-2 ring-destructive/10",
              )}
            >
              <Label htmlFor="respondent-name" className="text-base">
                Name
              </Label>
              <Input
                id="respondent-name"
                value={respondentName}
                onChange={(event) => setRespondentName(event.target.value)}
                placeholder="Your full name"
                className="h-13 rounded-2xl border-border/70 px-4 text-base"
              />
              {errors.respondentName ? (
                <p className="text-sm text-destructive">{errors.respondentName}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Enter your name clearly as it will identify your response.
                </p>
              )}
            </div>
            <div
              ref={(node) => {
                fieldRefs.current.respondentEmail = node;
              }}
              className={cn(
                "space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-all duration-300",
                errors.respondentEmail && "border-destructive/60 ring-2 ring-destructive/10",
              )}
            >
              <Label htmlFor="respondent-email" className="text-base">
                Email
              </Label>
              <Input
                id="respondent-email"
                type="email"
                value={respondentEmail}
                onChange={(event) => setRespondentEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-13 rounded-2xl border-border/70 px-4 text-base"
              />
              {errors.respondentEmail ? (
                <p className="text-sm text-destructive">{errors.respondentEmail}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  A single response is allowed for each email address.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          {sections.map((section) => (
            <Card
              key={section.id}
              className="overflow-hidden border-slate-200 bg-white shadow-sm"
            >
              <CardHeader className="border-b border-slate-200 bg-slate-50">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
                      {section.label}
                    </p>
                    <CardTitle className="text-xl">{section.title}</CardTitle>
                  </div>
                  <p className="text-sm font-medium text-slate-500">
                    {
                      section.questions.filter((question) =>
                        isAnswered(answers[question.id]),
                      ).length
                    }
                    /{section.questions.length} answered
                  </p>
                </div>
                {section.hint ? (
                  <CardDescription className="text-sm leading-6">
                    {section.hint}
                  </CardDescription>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-5 p-5 sm:p-6">
                {section.questions.map((question) => (
                  <div
                    key={question.id}
                    ref={(node) => {
                      fieldRefs.current[question.id] = node;
                    }}
                    className={cn(
                      "scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300",
                      errors[question.id]
                        ? "border-destructive/60 ring-2 ring-destructive/10"
                        : "hover:border-primary/20 hover:shadow-md",
                    )}
                  >
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                      <div className="inline-flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {question.position}
                      </div>
                      <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
                        {question.type.replaceAll("_", " ")}
                      </p>
                      {question.required ? (
                        <p className="text-sm font-medium text-slate-500">Required</p>
                      ) : null}
                    </div>
                    <div>
                      <QuestionField
                        question={question}
                        value={answers[question.id]}
                        onChange={(value) => {
                          setAnswers((current) => ({
                            ...current,
                            [question.id]: value,
                          }));
                          setErrors((current) => {
                            if (!current[question.id]) {
                              return current;
                            }

                            const nextErrors = { ...current };
                            delete nextErrors[question.id];
                            return nextErrors;
                          });
                        }}
                        error={errors[question.id]}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        {serverMessage ? (
          <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-4 text-sm leading-6 text-destructive shadow-sm">
            {serverMessage}
          </p>
        ) : null}

        <div className="sticky bottom-4 z-10">
          <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                You have completed {answeredRequiredFields} of {totalRequiredFields} required fields.
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                Review each section carefully before submitting your response.
              </p>
            </div>
            <Button
              disabled={isSubmitting}
              type="submit"
              className="h-12 rounded-2xl px-6 text-base shadow-md transition-all duration-300 hover:-translate-y-0.5"
            >
              {isSubmitting ? "Submitting..." : "Submit response"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

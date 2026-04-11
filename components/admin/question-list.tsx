import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SurveyQuestion } from "@/types/survey";

type QuestionListProps = {
  questions: SurveyQuestion[];
};

export function QuestionList({ questions }: QuestionListProps) {
  if (questions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No drafted questions yet</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Upload a DOCX or add questions manually to prepare the next survey draft.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map((question) => (
        <Card key={question.id}>
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div className="space-y-1">
              <CardTitle className="text-base">
                {question.position}. {question.label}
              </CardTitle>
              {question.description ? (
                <p className="text-sm text-muted-foreground">{question.description}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{question.type}</Badge>
              {question.required ? <Badge>Required</Badge> : null}
            </div>
          </CardHeader>
          {question.options.length > 0 ? (
            <CardContent className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              {question.options.map((option) => (
                <Badge key={option.id} variant="secondary">
                  {option.label}
                </Badge>
              ))}
            </CardContent>
          ) : null}
        </Card>
      ))}
    </div>
  );
}

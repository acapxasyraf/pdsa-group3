import { CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SubmissionSuccess() {
  return (
    <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/10 shadow-lg">
      <CardHeader className="space-y-4">
        <Badge className="w-fit rounded-full px-3 py-1">Submission received</Badge>
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <CheckCircle2 className="size-6" />
          </span>
          <CardTitle className="text-2xl">Response submitted successfully</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
        <p>
          Thank you for sharing your response. Your submission has been recorded
          for the active PSDA questionnaire.
        </p>
        <p>
          You may now close this page. If the survey allows only one response per
          email, your current email has already been used successfully.
        </p>
      </CardContent>
    </Card>
  );
}

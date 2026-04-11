import Link from "next/link";

import { QuestionEditor } from "@/components/admin/question-editor";
import { QuestionList } from "@/components/admin/question-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminSession } from "@/lib/auth";
import type { DraftImportItem } from "@/types/survey";
import { ensureDraftSurvey, getLatestImportDraft } from "@/lib/surveys";

export default async function AdminQuestionReviewPage() {
  await requireAdminSession();

  const draftSurvey = await ensureDraftSurvey();
  const latestImport = await getLatestImportDraft(draftSurvey.id);
  const importItems = (Array.isArray(latestImport?.items)
    ? latestImport.items
    : []) as DraftImportItem[];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">Review draft</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Review extracted questions</h2>
        <p className="text-muted-foreground">
          Confirm question wording, adjust types and options, then publish the survey.
        </p>
      </div>

      {latestImport ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{latestImport.sourceFileName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Imported items: {importItems.length}</p>
            <p>Created: {latestImport.createdAt.toLocaleString()}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No DOCX import yet</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Upload a DOCX first if you want the system to prefill the draft with
              extracted question candidates.
            </p>
            <Button asChild variant="outline">
              <Link href="/admin/questions/upload">Upload DOCX</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <QuestionEditor
        surveyId={draftSurvey.id}
        initialTitle={draftSurvey.title}
        initialDescription={draftSurvey.description}
        initialQuestions={draftSurvey.questions}
        importItems={importItems}
      />

      <div className="space-y-3">
        <h3 className="text-xl font-semibold">Draft preview</h3>
        <QuestionList questions={draftSurvey.questions} />
      </div>
    </div>
  );
}

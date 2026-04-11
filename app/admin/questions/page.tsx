import { QuestionEditor } from "@/components/admin/question-editor";
import { QuestionList } from "@/components/admin/question-list";
import { Badge } from "@/components/ui/badge";
import { requireAdminSession } from "@/lib/auth";
import { ensureDraftSurvey, getLatestImportDraft } from "@/lib/surveys";

export default async function AdminQuestionsPage() {
  await requireAdminSession();

  const draftSurvey = await ensureDraftSurvey();
  const latestImport = await getLatestImportDraft(draftSurvey.id);
  const importItems = Array.isArray(latestImport?.items) ? latestImport.items : [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">Draft editor</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Question management</h2>
        <p className="text-muted-foreground">
          Edit the current draft survey manually or refine questions imported from a DOCX.
        </p>
      </div>

      <QuestionEditor
        surveyId={draftSurvey.id}
        initialTitle={draftSurvey.title}
        initialDescription={draftSurvey.description}
        initialQuestions={draftSurvey.questions}
        importItems={importItems}
      />

      <div className="space-y-3">
        <h3 className="text-xl font-semibold">Current question preview</h3>
        <QuestionList questions={draftSurvey.questions} />
      </div>
    </div>
  );
}

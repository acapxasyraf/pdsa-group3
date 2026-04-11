import { QuestionEditor } from "@/components/admin/question-editor";
import { QuestionList } from "@/components/admin/question-list";
import { Badge } from "@/components/ui/badge";
import { requireAdminSession } from "@/lib/auth";
import { ensureDraftSurvey, getActiveSurvey, getLatestImportDraft } from "@/lib/surveys";

export default async function AdminQuestionsPage() {
  await requireAdminSession();

  const [draftSurvey, activeSurvey] = await Promise.all([
    ensureDraftSurvey(),
    getActiveSurvey(),
  ]);
  const latestImport = await getLatestImportDraft(draftSurvey.id);
  const importItems = Array.isArray(latestImport?.items) ? latestImport.items : [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">Draft editor</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Question management</h2>
        <p className="text-muted-foreground">
          Manage the draft survey, refine imported questions, or update the currently
          published live survey from this page.
        </p>
      </div>

      {activeSurvey ? (
        <div className="space-y-3">
          <h3 className="text-xl font-semibold">Published survey editor</h3>
          <p className="text-sm text-muted-foreground">
            Saving here creates a refreshed live version of the published survey while
            keeping earlier responses attached to the previous version.
          </p>
          <QuestionEditor
            surveyId={activeSurvey.id}
            editorMode="published"
            editorTitle="Published survey details"
            saveButtonLabel="Update published survey"
            initialTitle={activeSurvey.title}
            initialDescription={activeSurvey.description}
            initialQuestions={activeSurvey.questions}
            publishDisabled
          />
        </div>
      ) : null}

      <QuestionEditor
        surveyId={draftSurvey.id}
        editorMode="draft"
        editorTitle="Draft survey details"
        saveButtonLabel="Save draft"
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

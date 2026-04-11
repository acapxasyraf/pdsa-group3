import Link from "next/link";

import { UploadDropzone } from "@/components/admin/upload-dropzone";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { requireAdminSession } from "@/lib/auth";
import { ensureDraftSurvey } from "@/lib/surveys";

export default async function AdminQuestionUploadPage() {
  await requireAdminSession();

  const draftSurvey = await ensureDraftSurvey();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="outline">DOCX upload</Badge>
        <h2 className="text-3xl font-semibold tracking-tight">Import questionnaire draft</h2>
        <p className="text-muted-foreground">
          Upload a DOCX file, let the app extract likely question blocks, and continue
          reviewing the draft before publishing.
        </p>
      </div>

      <UploadDropzone surveyId={draftSurvey.id} />

      <Button asChild variant="outline">
        <Link href="/admin/questions/review">Go to review draft</Link>
      </Button>
    </div>
  );
}

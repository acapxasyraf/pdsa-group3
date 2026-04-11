"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type UploadDropzoneProps = {
  surveyId: string;
};

export function UploadDropzone({ surveyId }: UploadDropzoneProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function submitFile(file: File) {
    setIsUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append("surveyId", surveyId);
    formData.append("file", file);

    try {
      const response = await fetch("/api/admin/upload-docx", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(data.message ?? "Unable to upload the DOCX file.");
        return;
      }

      setMessage("DOCX draft uploaded and converted into editable questions.");
      router.refresh();
    } catch {
      setMessage("Unable to upload the DOCX file.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload questionnaire DOCX</CardTitle>
        <CardDescription>
          Drop a DOCX file here or browse your computer. The extracted questions
          will appear in the draft editor for review before publishing.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="flex min-h-48 items-center justify-center rounded-xl border border-dashed bg-muted/50 p-6 text-center"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const file = event.dataTransfer.files.item(0);

            if (file) {
              void submitFile(file);
            }
          }}
        >
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Supported format: .docx
            </p>
            <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
              Choose DOCX file
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept=".docx"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.item(0);

                if (file) {
                  void submitFile(file);
                }
              }}
            />
          </div>
        </div>

        {message ? (
          <p className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
            {message}
          </p>
        ) : null}

        {isUploading ? <p className="text-sm text-muted-foreground">Uploading...</p> : null}
      </CardContent>
    </Card>
  );
}

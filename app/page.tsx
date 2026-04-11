import { RespondentForm } from "@/components/public/respondent-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getActiveSurvey } from "@/lib/surveys";

export default async function Home() {
  const survey = await getActiveSurvey();

  return (
    <main className="relative flex-1 overflow-hidden bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_38%,#eef2f7_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.9),transparent_42%)]" />
      <div className="mx-auto max-w-5xl space-y-8">
        <section className="space-y-6">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Probability Statistic Data Analysis
          </p>
          <Card className="rounded-[2rem] border-slate-200 bg-white shadow-lg">
            <CardHeader className="space-y-4 sm:p-8">
              <CardTitle className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Domestic Tourism Survey
              </CardTitle>
              <CardContent className="p-0 text-base leading-8 text-slate-600 sm:text-lg">
                Your answers help us understand domestic travel behavior, spending
                patterns, and travel preferences among residents in Malaysia. The
                layout below is designed to keep every question easy to scan and every
                answer choice easy to understand.
              </CardContent>
            </CardHeader>
          </Card>
        </section>

        <section>
          {survey ? (
            <RespondentForm survey={survey} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No active survey yet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>The questionnaire is being prepared. Please refresh again shortly.</p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </main>
  );
}

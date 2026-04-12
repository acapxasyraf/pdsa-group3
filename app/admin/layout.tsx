import Link from "next/link";

import { Button } from "@/components/ui/button";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/questions", label: "Questions" },
  { href: "/admin/questions/upload", label: "DOCX Upload" },
  { href: "/admin/questions/review", label: "Review Draft" },
  { href: "/admin/responses", label: "Responses" },
  { href: "/admin/analytics", label: "Analytics" },
];

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-lg font-semibold">PSDA Admin Workspace</h1>
            <p className="text-sm text-muted-foreground">
              Manage survey drafts, respondent responses, and analytics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/">Public form</Link>
            </Button>
            <form action="/api/auth/logout" method="post">
              <Button type="submit" variant="outline">
                Log out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 rounded-[2rem] bg-background/80 px-4 py-6 shadow-sm ring-1 ring-foreground/8 backdrop-blur-sm sm:px-6 lg:px-8">
        <nav className="flex flex-wrap gap-2">
          {adminLinks.map((link) => (
            <Button key={link.href} asChild variant="outline" size="sm">
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

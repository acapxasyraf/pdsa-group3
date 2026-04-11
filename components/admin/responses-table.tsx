import { format } from "date-fns";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ResponsesTableProps = {
  rows: Array<{
    id: string;
    respondentName: string;
    respondentEmail: string;
    createdAt: Date;
    surveyTitle: string;
    browser: string;
    device: string;
    ipAddress: string;
    answersPreview: string;
  }>;
};

export function ResponsesTable({ rows }: ResponsesTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border bg-background p-6 text-sm text-muted-foreground">
        No responses have been submitted yet.
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Survey</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead>Browser</TableHead>
            <TableHead>Device</TableHead>
            <TableHead>IP Address</TableHead>
            <TableHead>Answer preview</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.respondentName}</TableCell>
              <TableCell>{row.respondentEmail}</TableCell>
              <TableCell>{row.surveyTitle}</TableCell>
              <TableCell>{format(row.createdAt, "PPpp")}</TableCell>
              <TableCell>{row.browser}</TableCell>
              <TableCell>{row.device}</TableCell>
              <TableCell>{row.ipAddress}</TableCell>
              <TableCell className="max-w-md text-sm text-muted-foreground">
                {row.answersPreview}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

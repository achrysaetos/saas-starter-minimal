import { getAccount } from "@/lib/account";
import { projectsCsv } from "@/lib/csv";
import { PLANS } from "@/lib/plans";
import { listProjects } from "@/lib/projects";

export async function GET() {
  const account = await getAccount();
  if (!PLANS[account.plan].csvExport) {
    return new Response("CSV export requires the Premium plan.", { status: 403 });
  }

  return new Response(projectsCsv(await listProjects(account.id)), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="projects.csv"',
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AuditTool } from "./audit-tool";

export const metadata = {
  title: "Audit SEO — RankFive",
};

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { projectId } = await searchParams;

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    select: { id: true, name: true, domain: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Audit SEO</h1>
        <p className="mt-1 text-sm text-slate-500">
          Analysez n&apos;importe quelle page et obtenez un plan d&apos;action priorisé pour viser le Top 5 de Google.
        </p>
      </div>

      <AuditTool projects={projects} defaultProjectId={projectId ?? null} />
    </div>
  );
}

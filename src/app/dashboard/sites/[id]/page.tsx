import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPlan } from "@/lib/plans";
import { KeywordsManager } from "./keywords-manager";
import { SiteHeader } from "./site-header";

export default async function SiteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      keywords: {
        include: { snapshots: { orderBy: { date: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
      audits: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!project || project.userId !== user.id) {
    notFound();
  }

  const plan = getPlan(user.plan);
  const totalKeywords = await prisma.keyword.count({
    where: { project: { userId: user.id } },
  });

  const keywords = project.keywords.map((k) => ({
    id: k.id,
    term: k.term,
    location: k.location,
    targetUrl: k.targetUrl,
    snapshots: k.snapshots.map((s) => ({ date: s.date.toISOString(), position: s.position })),
  }));

  return (
    <div className="space-y-6">
      <SiteHeader
        projectId={project.id}
        name={project.name}
        domain={project.domain}
        latestAudit={
          project.audits[0]
            ? { id: project.audits[0].id, score: project.audits[0].score, createdAt: project.audits[0].createdAt.toISOString() }
            : null
        }
      />

      <KeywordsManager
        projectId={project.id}
        keywords={keywords}
        maxKeywords={plan.maxKeywords}
        totalKeywordsUsed={totalKeywords}
        planName={plan.name}
      />
    </div>
  );
}

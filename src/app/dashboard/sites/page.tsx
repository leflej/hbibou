import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPlan } from "@/lib/plans";
import { SitesManager } from "./sites-manager";

export const metadata = {
  title: "Mes sites — RankFive",
};

export default async function SitesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    include: {
      keywords: true,
      audits: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  const plan = getPlan(user.plan);

  const data = projects.map((p) => ({
    id: p.id,
    name: p.name,
    domain: p.domain,
    keywordCount: p.keywords.length,
    latestAuditScore: p.audits[0]?.score ?? null,
  }));

  return (
    <SitesManager
      initialProjects={data}
      maxProjects={plan.maxProjects}
      planName={plan.name}
    />
  );
}

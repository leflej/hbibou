import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FileSearch, Globe, Plus, Target, TrendingUp } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getTrend } from "@/lib/rank-tracking";
import { getPlan } from "@/lib/plans";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { ScoreRing } from "@/components/ui/score-ring";
import { formatNumber } from "@/lib/utils";

export const metadata = {
  title: "Tableau de bord — RankFive",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    include: {
      keywords: {
        include: {
          snapshots: {
            orderBy: { date: "desc" },
            take: 2,
          },
        },
      },
      audits: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const plan = getPlan(user.plan);

  let totalKeywords = 0;
  let topFive = 0;
  let topTen = 0;
  let positionSum = 0;
  let positionCount = 0;

  for (const project of projects) {
    for (const keyword of project.keywords) {
      totalKeywords += 1;
      if (keyword.snapshots.length > 0) {
        const trend = getTrend(keyword.snapshots.slice().reverse());
        positionSum += trend.current;
        positionCount += 1;
        if (trend.inTopFive) topFive += 1;
        if (trend.inTopTen) topTen += 1;
      }
    }
  }

  const avgPosition = positionCount > 0 ? Math.round(positionSum / positionCount) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bonjour {user.name.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Offre <span className="font-medium text-slate-700">{plan.name}</span> ·{" "}
            {projects.length} / {plan.maxProjects} sites · {totalKeywords} / {plan.maxKeywords} mots-clés
          </p>
        </div>
        <div className="flex gap-3">
          <ButtonLink href="/dashboard/audit" variant="secondary" size="sm">
            <FileSearch className="h-4 w-4" />
            Audit SEO
          </ButtonLink>
          <ButtonLink href="/dashboard/sites" size="sm">
            <Plus className="h-4 w-4" />
            Ajouter un site
          </ButtonLink>
        </div>
      </div>

      {projects.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <Target className="h-7 w-7" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Ajoutez votre premier site pour démarrer
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              Suivez vos mots-clés, lancez un audit SEO et obtenez votre plan
              d&apos;action pour viser le Top 5 de Google.
            </p>
          </div>
          <ButtonLink href="/dashboard/sites">
            <Plus className="h-4 w-4" />
            Ajouter un site
          </ButtonLink>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Sites suivis" value={String(projects.length)} icon={Globe} accent="indigo" />
            <StatCard label="Mots-clés suivis" value={formatNumber(totalKeywords)} icon={Target} accent="indigo" />
            <StatCard
              label="Mots-clés dans le Top 5"
              value={formatNumber(topFive)}
              icon={TrendingUp}
              accent="emerald"
              hint={`${formatNumber(topTen)} dans le Top 10`}
            />
            <StatCard
              label="Position moyenne"
              value={avgPosition !== null ? `#${avgPosition}` : "—"}
              icon={Target}
              accent="amber"
            />
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Vos sites</h2>
              <Link href="/dashboard/sites" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                Gérer les sites →
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => {
                const latestAudit = project.audits[0];
                const projectTopFive = project.keywords.filter((k) => {
                  if (k.snapshots.length === 0) return false;
                  return getTrend(k.snapshots.slice().reverse()).inTopFive;
                }).length;

                return (
                  <Card key={project.id}>
                    <CardContent className="flex items-center gap-4">
                      {latestAudit ? (
                        <ScoreRing score={latestAudit.score} size={64} strokeWidth={6} />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-400">
                          N/A
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{project.name}</p>
                        <p className="text-sm text-slate-500">{project.domain}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge variant="info">{project.keywords.length} mots-clés</Badge>
                          {projectTopFive > 0 && (
                            <Badge variant="success">{projectTopFive} en Top 5</Badge>
                          )}
                        </div>
                      </div>
                      <Link
                        href={`/dashboard/sites/${project.id}`}
                        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

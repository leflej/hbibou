import Link from "next/link";
import { ArrowLeft, FileSearch } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { ScoreRing } from "@/components/ui/score-ring";
import { formatDate } from "@/lib/utils";

interface LatestAudit {
  id: string;
  score: number;
  createdAt: string;
}

export function SiteHeader({
  projectId,
  name,
  domain,
  latestAudit,
}: {
  projectId: string;
  name: string;
  domain: string;
  latestAudit: LatestAudit | null;
}) {
  return (
    <div className="space-y-4">
      <Link href="/dashboard/sites" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" />
        Retour aux sites
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
          <p className="mt-1 text-sm text-slate-500">{domain}</p>
        </div>
        <ButtonLink href={`/dashboard/audit?projectId=${projectId}`} variant="secondary" size="sm">
          <FileSearch className="h-4 w-4" />
          Lancer un audit SEO
        </ButtonLink>
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-4">
          {latestAudit ? (
            <>
              <ScoreRing score={latestAudit.score} size={72} strokeWidth={6} />
              <div>
                <p className="text-sm font-medium text-slate-900">Score SEO actuel</p>
                <p className="text-sm text-slate-500">Dernier audit : {formatDate(latestAudit.createdAt)}</p>
                <Link href={`/dashboard/audit?projectId=${projectId}`} className="mt-1 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  Voir le détail de l&apos;audit →
                </Link>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex h-18 w-18 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-400">
                N/A
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Aucun audit SEO encore réalisé</p>
                <p className="text-sm text-slate-500">Lancez un audit pour obtenir un score et un plan d&apos;action.</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ScoreRing } from "@/components/ui/score-ring";
import type { AuditIssueStatus, AuditResult } from "@/lib/seo-audit";

const statusConfig: Record<
  AuditIssueStatus,
  { icon: typeof CheckCircle2; iconColor: string; heading: string }
> = {
  error: { icon: XCircle, iconColor: "text-red-500", heading: "À corriger en priorité" },
  warning: { icon: AlertTriangle, iconColor: "text-amber-500", heading: "À améliorer" },
  success: { icon: CheckCircle2, iconColor: "text-emerald-500", heading: "Points forts" },
};

export function AuditResults({ result }: { result: AuditResult }) {
  const grouped: Record<AuditIssueStatus, typeof result.issues> = {
    error: result.issues.filter((i) => i.status === "error"),
    warning: result.issues.filter((i) => i.status === "warning"),
    success: result.issues.filter((i) => i.status === "success"),
  };

  const scoreMessage =
    result.score >= 80
      ? "Excellent ! Cette page est bien optimisée pour viser le Top 5."
      : result.score >= 50
        ? "Des optimisations ciblées sont nécessaires pour viser le Top 5."
        : "Plusieurs problèmes importants freinent le référencement de cette page.";

  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-start">
        <ScoreRing score={result.score} size={96} strokeWidth={8} />
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Score SEO : {result.score}/100</h2>
          <p className="mt-1 text-sm text-slate-600">{scoreMessage}</p>
          <p className="mt-1 break-all text-xs text-slate-400">{result.url}</p>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-900">Indicateurs clés</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Metric label="Titre" value={`${result.metrics.titleLength} car.`} />
          <Metric label="Meta description" value={`${result.metrics.metaDescriptionLength} car.`} />
          <Metric label="Nombre de mots" value={String(result.metrics.wordCount)} />
          <Metric label="Images sans alt" value={`${result.metrics.imagesMissingAlt} / ${result.metrics.imageCount}`} />
          <Metric label="Liens internes" value={String(result.metrics.internalLinks)} />
          <Metric label="Liens externes" value={String(result.metrics.externalLinks)} />
          <Metric label="Balises H1" value={String(result.metrics.h1Count)} />
          <Metric label="Poids HTML" value={`${result.metrics.pageSizeKb} Ko`} />
        </div>
      </Card>

      {(["error", "warning", "success"] as const).map((status) => {
        const issues = grouped[status];
        if (issues.length === 0) return null;
        const { icon: Icon, iconColor, heading } = statusConfig[status];

        return (
          <div key={status}>
            <h3 className="text-sm font-semibold text-slate-900">
              {heading} ({issues.length})
            </h3>
            <div className="mt-3 space-y-2">
              {issues.map((issue) => (
                <Card key={issue.id} className="p-4">
                  <div className="flex gap-3">
                    <Icon className={`mt-0.5 h-5 w-5 flex-shrink-0 ${iconColor}`} />
                    <div>
                      <p className="font-medium text-slate-900">{issue.title}</p>
                      <p className="mt-0.5 text-sm text-slate-600">{issue.description}</p>
                      {issue.recommendation && (
                        <p className="mt-1.5 text-sm text-indigo-700">
                          💡 {issue.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-base font-semibold text-slate-900">{value}</p>
    </div>
  );
}

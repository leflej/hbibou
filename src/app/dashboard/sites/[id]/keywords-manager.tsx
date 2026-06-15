"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { RankChart } from "@/components/dashboard/rank-chart";
import { getTrend } from "@/lib/rank-tracking";

interface Snapshot {
  date: string;
  position: number;
}

interface KeywordData {
  id: string;
  term: string;
  location: string;
  targetUrl: string | null;
  snapshots: Snapshot[];
}

export function KeywordsManager({
  projectId,
  keywords: initialKeywords,
  maxKeywords,
  totalKeywordsUsed,
  planName,
}: {
  projectId: string;
  keywords: KeywordData[];
  maxKeywords: number;
  totalKeywordsUsed: number;
  planName: string;
}) {
  const router = useRouter();
  const [keywords, setKeywords] = useState(initialKeywords);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const atLimit = totalKeywordsUsed >= maxKeywords;

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      term: form.get("term"),
      location: form.get("location") || "France",
      targetUrl: form.get("targetUrl"),
    };

    try {
      const res = await fetch(`/api/projects/${projectId}/keywords`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Une erreur est survenue.");
        setLoading(false);
        return;
      }
      setKeywords((prev) => [
        {
          id: data.keyword.id,
          term: data.keyword.term,
          location: data.keyword.location,
          targetUrl: data.keyword.targetUrl,
          snapshots: data.keyword.snapshots.map((s: Snapshot) => ({
            date: s.date,
            position: s.position,
          })),
        },
        ...prev,
      ]);
      setShowForm(false);
      setLoading(false);
      router.refresh();
    } catch {
      setError("Impossible de se connecter au serveur.");
      setLoading(false);
    }
  }

  async function handleCheck(id: string) {
    setCheckingId(id);
    try {
      const res = await fetch(`/api/keywords/${id}/check`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setKeywords((prev) =>
          prev.map((k) =>
            k.id === id
              ? {
                  ...k,
                  snapshots: data.keyword.snapshots.map((s: Snapshot) => ({
                    date: s.date,
                    position: s.position,
                  })),
                }
              : k
          )
        );
        router.refresh();
      }
    } finally {
      setCheckingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/keywords/${id}`, { method: "DELETE" });
      if (res.ok) {
        setKeywords((prev) => prev.filter((k) => k.id !== id));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Mots-clés suivis</h2>
          <p className="text-sm text-slate-500">
            {totalKeywordsUsed} / {maxKeywords} mots-clés utilisés sur l&apos;offre {planName}
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} disabled={atLimit && !showForm} size="sm">
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Annuler" : "Ajouter un mot-clé"}
        </Button>
      </div>

      {atLimit && !showForm && (
        <Card className="border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Vous avez atteint la limite de mots-clés de votre offre {planName}.{" "}
          <Link href="/dashboard/billing" className="font-medium underline">
            Passez à une offre supérieure
          </Link>{" "}
          pour en suivre davantage.
        </Card>
      )}

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleAdd} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
                {error}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <Label htmlFor="term">Mot-clé</Label>
                <Input id="term" name="term" required placeholder="plombier paris 15" />
              </div>
              <div>
                <Label htmlFor="location">Localisation</Label>
                <Input id="location" name="location" defaultValue="France" placeholder="France" />
              </div>
              <div>
                <Label htmlFor="targetUrl">Page cible (optionnel)</Label>
                <Input id="targetUrl" name="targetUrl" placeholder="https://monsite.fr/page" />
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Ajouter le mot-clé
            </Button>
          </form>
        </Card>
      )}

      {keywords.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <Target className="h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun mot-clé suivi pour ce site.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {keywords.map((keyword) => {
            const trend = getTrend(keyword.snapshots);
            const expanded = expandedId === keyword.id;

            return (
              <Card key={keyword.id}>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => setExpandedId(expanded ? null : keyword.id)}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-bold text-indigo-600">
                        #{trend.current}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{keyword.term}</p>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3" />
                          {keyword.location}
                          {keyword.targetUrl && (
                            <span className="ml-1 truncate text-slate-400">· {keyword.targetUrl}</span>
                          )}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2">
                      {trend.inTopFive && <Badge variant="success">Top 5</Badge>}
                      {!trend.inTopFive && trend.inTopTen && <Badge variant="info">Top 10</Badge>}
                      {trend.delta !== null && trend.delta !== 0 && (
                        <Badge variant={trend.delta > 0 ? "success" : "error"}>
                          {trend.delta > 0 ? (
                            <TrendingUp className="h-3.5 w-3.5" />
                          ) : (
                            <TrendingDown className="h-3.5 w-3.5" />
                          )}
                          {Math.abs(trend.delta)}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCheck(keyword.id)}
                        disabled={checkingId === keyword.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        aria-label="Vérifier la position"
                        title="Vérifier la position"
                      >
                        {checkingId === keyword.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(keyword.id)}
                        disabled={deletingId === keyword.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Supprimer le mot-clé"
                      >
                        {deletingId === keyword.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => setExpandedId(expanded ? null : keyword.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Afficher le graphique"
                      >
                        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <RankChart data={keyword.snapshots} />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

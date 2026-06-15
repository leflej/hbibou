"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { AuditResults } from "./audit-results";
import type { AuditResult } from "@/lib/seo-audit";

interface ProjectOption {
  id: string;
  name: string;
  domain: string;
}

export function AuditTool({
  projects,
  defaultProjectId,
}: {
  projects: ProjectOption[];
  defaultProjectId: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AuditResult | null>(null);

  const selectedProject = projects.find((p) => p.id === defaultProjectId);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);

    const form = new FormData(e.currentTarget);
    const projectId = form.get("projectId");
    const payload = {
      url: form.get("url"),
      projectId: projectId && projectId !== "" ? projectId : undefined,
    };

    try {
      const res = await fetch("/api/audit", {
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
      setResult(data.result);
      setLoading(false);
      router.refresh();
    } catch {
      setError("Impossible de se connecter au serveur.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
              {error}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Label htmlFor="url">URL à analyser</Label>
              <Input
                id="url"
                name="url"
                required
                placeholder="https://monsite.fr/page"
                defaultValue={selectedProject ? `https://${selectedProject.domain}` : ""}
              />
            </div>
            {projects.length > 0 && (
              <div>
                <Label htmlFor="projectId">Enregistrer pour le site</Label>
                <select
                  id="projectId"
                  name="projectId"
                  defaultValue={defaultProjectId ?? ""}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Ne pas enregistrer</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Lancer l&apos;audit
          </Button>
        </form>
      </Card>

      {loading && (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="text-sm text-slate-500">Analyse de la page en cours…</p>
        </Card>
      )}

      {result && !loading && <AuditResults result={result} />}
    </div>
  );
}

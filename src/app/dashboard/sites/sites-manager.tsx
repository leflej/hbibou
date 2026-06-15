"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, Loader2, Plus, Trash2, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { ScoreRing } from "@/components/ui/score-ring";

interface ProjectSummary {
  id: string;
  name: string;
  domain: string;
  keywordCount: number;
  latestAuditScore: number | null;
}

export function SitesManager({
  initialProjects,
  maxProjects,
  planName,
}: {
  initialProjects: ProjectSummary[];
  maxProjects: number;
  planName: string;
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const atLimit = projects.length >= maxProjects;

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      domain: form.get("domain"),
    };

    try {
      const res = await fetch("/api/projects", {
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
      setProjects((prev) => [
        {
          id: data.project.id,
          name: data.project.name,
          domain: data.project.domain,
          keywordCount: 0,
          latestAuditScore: null,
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

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes sites</h1>
          <p className="mt-1 text-sm text-slate-500">
            {projects.length} / {maxProjects} sites utilisés sur l&apos;offre {planName}
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} disabled={atLimit && !showForm}>
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Annuler" : "Ajouter un site"}
        </Button>
      </div>

      {atLimit && !showForm && (
        <Card className="border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Vous avez atteint la limite de sites de votre offre {planName}.{" "}
          <Link href="/dashboard/billing" className="font-medium underline">
            Passez à une offre supérieure
          </Link>{" "}
          pour suivre plus de sites.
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Nom du site</Label>
                <Input id="name" name="name" required placeholder="Mon Entreprise" />
              </div>
              <div>
                <Label htmlFor="domain">Domaine</Label>
                <Input id="domain" name="domain" required placeholder="monentreprise.fr" />
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Ajouter le site
            </Button>
          </form>
        </Card>
      )}

      {projects.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <Globe className="h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun site pour le moment.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardContent className="flex items-center gap-4">
                {project.latestAuditScore !== null ? (
                  <ScoreRing score={project.latestAuditScore} size={56} strokeWidth={5} />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-400">
                    N/A
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{project.name}</p>
                  <p className="text-sm text-slate-500">{project.domain}</p>
                  <Badge variant="info" className="mt-2">
                    {project.keywordCount} mots-clés
                  </Badge>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Link
                    href={`/dashboard/sites/${project.id}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(project.id)}
                    disabled={deletingId === project.id}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Supprimer le site"
                  >
                    {deletingId === project.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

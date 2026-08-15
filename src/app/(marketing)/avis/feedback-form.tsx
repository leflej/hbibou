"use client";

import { useState } from "react";
import { Star, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const GOOGLE_REVIEW_LINK = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_LINK ?? "";

export function FeedbackForm() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Merci de choisir une note avant d'envoyer votre avis.");
      return;
    }
    if (!comment.trim()) {
      setError("Veuillez décrire votre expérience.");
      return;
    }

    setError("");
    setStatus("submitting");

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim(), email: email.trim() }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Une erreur est survenue.");
      }

      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Merci beaucoup pour votre retour !
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Nous avons bien reçu votre avis et le prenons très au sérieux.
        </p>
        {GOOGLE_REVIEW_LINK && (
          <div className="mt-6 border-t border-slate-100 pt-6">
            <p className="text-sm text-slate-500">
              Si vous avez un instant, vous pouvez aussi partager votre avis publiquement sur Google.
            </p>
            <a
              href={GOOGLE_REVIEW_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              Laisser un avis Google
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
    >
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
            onClick={() => setRating(value)}
            onMouseEnter={() => setHoverRating(value)}
            onMouseLeave={() => setHoverRating(0)}
            className="cursor-pointer p-1"
          >
            <Star
              className={cn(
                "h-9 w-9 transition-colors",
                (hoverRating || rating) >= value
                  ? "fill-amber-400 text-amber-400"
                  : "fill-transparent text-slate-300"
              )}
            />
          </button>
        ))}
      </div>

      <div className="mt-6">
        <label htmlFor="comment" className="block text-sm font-medium text-slate-700">
          Votre expérience
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Décrivez votre expérience en détail..."
          required
          className="mt-2 min-h-[120px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          Email (optionnel, pour vous recontacter)
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="vous@exemple.com"
          className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <Button type="submit" size="lg" className="mt-6 w-full" disabled={status === "submitting"}>
        {status === "submitting" ? "Envoi en cours..." : "Envoyer mon avis"}
      </Button>
    </form>
  );
}

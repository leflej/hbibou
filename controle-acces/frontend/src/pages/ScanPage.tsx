import { FormEvent, useState } from "react";
import { api } from "../api/client";
import type { LookupResult } from "../api/types";

export default function ScanPage() {
  const [plate, setPlate] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!plate.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.lookupPlate(plate.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Scanner / saisir un matricule</h2>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="Ex: 12345-A-67"
            autoFocus
            className="flex-1 border border-slate-300 rounded-lg px-4 py-3 text-2xl tracking-widest uppercase font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg px-6 py-3 text-lg"
          >
            {loading ? "Recherche..." : "Verifier"}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-800 rounded-xl p-4">
          {error}
        </div>
      )}

      {result && (
        <div
          className={`rounded-xl shadow p-6 border-2 ${
            result.authorized
              ? "bg-green-50 border-green-400"
              : "bg-red-50 border-red-400"
          }`}
        >
          {result.authorized ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-green-700">ACCES AUTORISE</span>
                <span className="font-mono text-xl bg-white px-3 py-1 rounded border">
                  {result.plate}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-lg">
                <Info label="Resident" value={`${result.resident?.firstName} ${result.resident?.lastName}`} />
                <Info label="Telephone" value={result.resident?.phone || "-"} />
                <Info label="Immeuble" value={result.building?.name || "-"} />
                <Info label="Appartement" value={result.apartment?.number || "-"} />
                <Info label="Etage" value={String(result.apartment?.floor ?? "-")} />
                <Info label="Vehicules enregistres" value={String(result.vehicleCount ?? "-")} />
              </div>
              {result.vehicleCount && result.vehicleCount > 1 && (
                <div className="bg-amber-100 border border-amber-400 text-amber-800 rounded-lg px-4 py-2 font-medium">
                  Attention : ce resident possede {result.vehicleCount} vehicules enregistres.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <span className="text-2xl font-bold text-red-700">VEHICULE INCONNU</span>
              <p className="text-lg">
                Le matricule <span className="font-mono font-semibold">{result.plate}</span> n'est
                associe a aucun resident de la residence.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-lg px-4 py-2 border">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}

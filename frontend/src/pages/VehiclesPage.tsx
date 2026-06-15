import { FormEvent, useEffect, useState } from "react";
import { api } from "../api/client";
import type { Resident, Vehicle } from "../api/types";

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [alert, setAlert] = useState<string | null>(null);

  const [form, setForm] = useState({ plate: "", brand: "", color: "", residentId: "" });

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [v, r] = await Promise.all([api.getVehicles(), api.getResidents()]);
      setVehicles(v);
      setResidents(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.plate.trim() || !form.residentId) return;

    setError(null);
    setAlert(null);
    try {
      const result = await api.createVehicle({
        plate: form.plate.trim(),
        brand: form.brand.trim() || undefined,
        color: form.color.trim() || undefined,
        residentId: Number(form.residentId),
      });
      setForm({ plate: "", brand: "", color: "", residentId: "" });
      if (result.alert) {
        setAlert(result.alert);
      }
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement");
    }
  }

  async function handleDelete(id: number) {
    await api.deleteVehicle(id);
    await loadAll();
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-300 text-red-800 rounded-xl p-4">{error}</div>
      )}
      {alert && (
        <div className="bg-amber-100 border border-amber-400 text-amber-800 rounded-xl p-4 font-medium">
          {alert}
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Enregistrer un vehicule</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input
            value={form.plate}
            onChange={(e) => setForm({ ...form, plate: e.target.value })}
            placeholder="Matricule"
            className="border border-slate-300 rounded-lg px-3 py-2 uppercase"
          />
          <input
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            placeholder="Marque (optionnel)"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            placeholder="Couleur (optionnel)"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <select
            value={form.residentId}
            onChange={(e) => setForm({ ...form, residentId: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="">Resident proprietaire</option>
            {residents.map((r) => (
              <option key={r.id} value={r.id}>
                {r.firstName} {r.lastName} - {r.apartment?.building?.name} Appt {r.apartment?.number}
              </option>
            ))}
          </select>
          <button type="submit" className="sm:col-span-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium">
            Enregistrer
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Vehicules enregistres</h2>
        <ul className="space-y-2">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-2">
              <span>
                <span className="font-mono font-semibold">{vehicle.plate}</span>{" "}
                {vehicle.brand && `- ${vehicle.brand}`} {vehicle.color && `(${vehicle.color})`} -{" "}
                {vehicle.resident?.firstName} {vehicle.resident?.lastName} ({vehicle.resident?.apartment?.building?.name}{" "}
                Appt {vehicle.resident?.apartment?.number})
              </span>
              <button onClick={() => handleDelete(vehicle.id)} className="text-red-600 text-sm hover:underline">
                Supprimer
              </button>
            </li>
          ))}
          {vehicles.length === 0 && <p className="text-slate-500">Aucun vehicule enregistre.</p>}
        </ul>
      </div>
    </div>
  );
}

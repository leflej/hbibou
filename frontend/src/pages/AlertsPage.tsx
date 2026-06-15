import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { MultiVehicleAlert } from "../api/types";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<MultiVehicleAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getMultiVehicleAlerts()
      .then(setAlerts)
      .catch((err) => setError(err instanceof Error ? err.message : "Erreur de chargement"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Chargement...</p>;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-2">Residents avec plusieurs vehicules</h2>
        <p className="text-slate-500 mb-4">
          Ces residents ont enregistre plus d'un vehicule dans la residence.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 rounded-xl p-4 mb-4">{error}</div>
        )}

        {alerts.length === 0 && !error && (
          <p className="text-slate-500">Aucune alerte pour le moment.</p>
        )}

        <ul className="space-y-3">
          {alerts.map((alert) => (
            <li key={alert.resident.id} className="bg-amber-50 border border-amber-300 rounded-lg p-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-semibold">
                  {alert.resident.firstName} {alert.resident.lastName} - {alert.building.name} Appt{" "}
                  {alert.apartment.number} (Etage {alert.apartment.floor})
                </span>
                <span className="bg-amber-200 text-amber-900 rounded-full px-3 py-1 text-sm font-medium">
                  {alert.vehicleCount} vehicules
                </span>
              </div>
              <ul className="mt-2 flex flex-wrap gap-2">
                {alert.vehicles.map((vehicle) => (
                  <li key={vehicle.id} className="bg-white border rounded px-3 py-1 font-mono text-sm">
                    {vehicle.plate} {vehicle.brand && `- ${vehicle.brand}`} {vehicle.color && `(${vehicle.color})`}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

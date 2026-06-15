import { FormEvent, useEffect, useState } from "react";
import { api } from "../api/client";
import type { Apartment, Building, Resident } from "../api/types";

export default function ResidentsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newBuildingName, setNewBuildingName] = useState("");
  const [newApartment, setNewApartment] = useState({ number: "", floor: "", buildingId: "" });
  const [newResident, setNewResident] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    apartmentId: "",
  });

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [b, a, r] = await Promise.all([
        api.getBuildings(),
        api.getApartments(),
        api.getResidents(),
      ]);
      setBuildings(b);
      setApartments(a);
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

  async function handleAddBuilding(event: FormEvent) {
    event.preventDefault();
    if (!newBuildingName.trim()) return;
    await api.createBuilding(newBuildingName.trim());
    setNewBuildingName("");
    await loadAll();
  }

  async function handleAddApartment(event: FormEvent) {
    event.preventDefault();
    if (!newApartment.number.trim() || !newApartment.floor || !newApartment.buildingId) return;
    await api.createApartment({
      number: newApartment.number.trim(),
      floor: Number(newApartment.floor),
      buildingId: Number(newApartment.buildingId),
    });
    setNewApartment({ number: "", floor: "", buildingId: "" });
    await loadAll();
  }

  async function handleAddResident(event: FormEvent) {
    event.preventDefault();
    if (!newResident.firstName.trim() || !newResident.lastName.trim() || !newResident.apartmentId) return;
    await api.createResident({
      firstName: newResident.firstName.trim(),
      lastName: newResident.lastName.trim(),
      phone: newResident.phone.trim() || undefined,
      apartmentId: Number(newResident.apartmentId),
    });
    setNewResident({ firstName: "", lastName: "", phone: "", apartmentId: "" });
    await loadAll();
  }

  async function handleDeleteResident(id: number) {
    await api.deleteResident(id);
    await loadAll();
  }

  async function handleDeleteApartment(id: number) {
    await api.deleteApartment(id);
    await loadAll();
  }

  async function handleDeleteBuilding(id: number) {
    await api.deleteBuilding(id);
    await loadAll();
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-red-50 border border-red-300 text-red-800 rounded-xl p-4">{error}</div>
      )}

      <Section title="Immeubles">
        <ul className="space-y-2">
          {buildings.map((building) => (
            <li key={building.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-2">
              <span className="font-medium">{building.name}</span>
              <button onClick={() => handleDeleteBuilding(building.id)} className="text-red-600 text-sm hover:underline">
                Supprimer
              </button>
            </li>
          ))}
          {buildings.length === 0 && <p className="text-slate-500">Aucun immeuble.</p>}
        </ul>
        <form onSubmit={handleAddBuilding} className="flex gap-2 mt-4">
          <input
            value={newBuildingName}
            onChange={(e) => setNewBuildingName(e.target.value)}
            placeholder="Nom de l'immeuble"
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2"
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium">
            Ajouter
          </button>
        </form>
      </Section>

      <Section title="Appartements">
        <ul className="space-y-2">
          {apartments.map((apartment) => (
            <li key={apartment.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-2">
              <span>
                <span className="font-medium">{apartment.building?.name}</span> - Appt{" "}
                {apartment.number} (Etage {apartment.floor})
              </span>
              <button onClick={() => handleDeleteApartment(apartment.id)} className="text-red-600 text-sm hover:underline">
                Supprimer
              </button>
            </li>
          ))}
          {apartments.length === 0 && <p className="text-slate-500">Aucun appartement.</p>}
        </ul>
        <form onSubmit={handleAddApartment} className="grid grid-cols-1 sm:grid-cols-4 gap-2 mt-4">
          <select
            value={newApartment.buildingId}
            onChange={(e) => setNewApartment({ ...newApartment, buildingId: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="">Immeuble</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            value={newApartment.number}
            onChange={(e) => setNewApartment({ ...newApartment, number: e.target.value })}
            placeholder="N appartement"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            value={newApartment.floor}
            onChange={(e) => setNewApartment({ ...newApartment, floor: e.target.value })}
            placeholder="Etage"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium">
            Ajouter
          </button>
        </form>
      </Section>

      <Section title="Residents">
        <ul className="space-y-2">
          {residents.map((resident) => (
            <li key={resident.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-2">
              <span>
                <span className="font-medium">
                  {resident.firstName} {resident.lastName}
                </span>{" "}
                - {resident.apartment?.building?.name} Appt {resident.apartment?.number} (Etage{" "}
                {resident.apartment?.floor}) - {resident.phone || "sans tel."} -{" "}
                {resident.vehicles?.length ?? 0} vehicule(s)
              </span>
              <button onClick={() => handleDeleteResident(resident.id)} className="text-red-600 text-sm hover:underline">
                Supprimer
              </button>
            </li>
          ))}
          {residents.length === 0 && <p className="text-slate-500">Aucun resident.</p>}
        </ul>
        <form onSubmit={handleAddResident} className="grid grid-cols-1 sm:grid-cols-4 gap-2 mt-4">
          <input
            value={newResident.firstName}
            onChange={(e) => setNewResident({ ...newResident, firstName: e.target.value })}
            placeholder="Prenom"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            value={newResident.lastName}
            onChange={(e) => setNewResident({ ...newResident, lastName: e.target.value })}
            placeholder="Nom"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            value={newResident.phone}
            onChange={(e) => setNewResident({ ...newResident, phone: e.target.value })}
            placeholder="Telephone"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <select
            value={newResident.apartmentId}
            onChange={(e) => setNewResident({ ...newResident, apartmentId: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="">Appartement</option>
            {apartments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.building?.name} - Appt {a.number} (Etage {a.floor})
              </option>
            ))}
          </select>
          <button type="submit" className="sm:col-span-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium">
            Ajouter le resident
          </button>
        </form>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}

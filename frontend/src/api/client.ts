import type {
  Apartment,
  Building,
  LookupResult,
  MultiVehicleAlert,
  Resident,
  Vehicle,
} from "./types";

const BASE_URL = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || `Erreur ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  // Immeubles
  getBuildings: () => request<Building[]>("/buildings"),
  createBuilding: (name: string) =>
    request<Building>("/buildings", { method: "POST", body: JSON.stringify({ name }) }),
  deleteBuilding: (id: number) => request<void>(`/buildings/${id}`, { method: "DELETE" }),

  // Appartements
  getApartments: (buildingId?: number) =>
    request<Apartment[]>(`/apartments${buildingId ? `?buildingId=${buildingId}` : ""}`),
  createApartment: (data: { number: string; floor: number; buildingId: number }) =>
    request<Apartment>("/apartments", { method: "POST", body: JSON.stringify(data) }),
  deleteApartment: (id: number) => request<void>(`/apartments/${id}`, { method: "DELETE" }),

  // Residents
  getResidents: () => request<Resident[]>("/residents"),
  createResident: (data: {
    firstName: string;
    lastName: string;
    phone?: string;
    apartmentId: number;
  }) => request<Resident>("/residents", { method: "POST", body: JSON.stringify(data) }),
  deleteResident: (id: number) => request<void>(`/residents/${id}`, { method: "DELETE" }),

  // Vehicules
  getVehicles: () => request<Vehicle[]>("/vehicles"),
  lookupPlate: (plate: string) =>
    request<LookupResult>(`/vehicles/lookup/${encodeURIComponent(plate)}`),
  createVehicle: (data: { plate: string; brand?: string; color?: string; residentId: number }) =>
    request<{ vehicle: Vehicle; vehicleCount: number; alert: string | null }>("/vehicles", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteVehicle: (id: number) => request<void>(`/vehicles/${id}`, { method: "DELETE" }),

  // Alertes
  getMultiVehicleAlerts: () => request<MultiVehicleAlert[]>("/alerts/multi-vehicle"),
};

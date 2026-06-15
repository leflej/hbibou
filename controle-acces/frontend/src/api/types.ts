export interface Building {
  id: number;
  name: string;
  apartments?: Apartment[];
}

export interface Apartment {
  id: number;
  number: string;
  floor: number;
  buildingId: number;
  building?: Building;
  residents?: Resident[];
}

export interface Resident {
  id: number;
  firstName: string;
  lastName: string;
  phone: string | null;
  apartmentId: number;
  apartment?: Apartment & { building?: Building };
  vehicles?: Vehicle[];
}

export interface Vehicle {
  id: number;
  plate: string;
  brand: string | null;
  color: string | null;
  residentId: number;
  createdAt: string;
  resident?: Resident;
}

export interface LookupResult {
  authorized: boolean;
  plate: string;
  resident?: {
    id: number;
    firstName: string;
    lastName: string;
    phone: string | null;
  };
  apartment?: {
    number: string;
    floor: number;
  };
  building?: {
    name: string;
  };
  vehicleCount?: number;
}

export interface MultiVehicleAlert {
  resident: { id: number; firstName: string; lastName: string };
  apartment: { number: string; floor: number };
  building: { name: string };
  vehicleCount: number;
  vehicles: { id: number; plate: string; brand: string | null; color: string | null }[];
}

import { Router } from "express";
import { prisma } from "../../db.js";

export const alertsRouter = Router();

// Residents possedant plus d'un vehicule enregistre
alertsRouter.get("/multi-vehicle", async (_req, res) => {
  const residents = await prisma.resident.findMany({
    include: { vehicles: true, apartment: { include: { building: true } } },
  });

  const alerts = residents
    .filter((resident) => resident.vehicles.length > 1)
    .map((resident) => ({
      resident: {
        id: resident.id,
        firstName: resident.firstName,
        lastName: resident.lastName,
      },
      apartment: {
        number: resident.apartment.number,
        floor: resident.apartment.floor,
      },
      building: {
        name: resident.apartment.building.name,
      },
      vehicleCount: resident.vehicles.length,
      vehicles: resident.vehicles.map((vehicle) => ({
        id: vehicle.id,
        plate: vehicle.plate,
        brand: vehicle.brand,
        color: vehicle.color,
      })),
    }));

  res.json(alerts);
});

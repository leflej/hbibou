import { Router } from "express";
import { prisma } from "../../db.js";

export const vehiclesRouter = Router();

vehiclesRouter.get("/", async (_req, res) => {
  const vehicles = await prisma.vehicle.findMany({
    include: { resident: { include: { apartment: { include: { building: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(vehicles);
});

// Recherche par matricule (scan barriere)
vehiclesRouter.get("/lookup/:plate", async (req, res) => {
  const plate = req.params.plate.trim().toUpperCase();

  const vehicle = await prisma.vehicle.findUnique({
    where: { plate },
    include: {
      resident: {
        include: {
          apartment: { include: { building: true } },
          vehicles: true,
        },
      },
    },
  });

  if (!vehicle) {
    return res.json({ authorized: false, plate });
  }

  res.json({
    authorized: true,
    plate: vehicle.plate,
    resident: {
      id: vehicle.resident.id,
      firstName: vehicle.resident.firstName,
      lastName: vehicle.resident.lastName,
      phone: vehicle.resident.phone,
    },
    apartment: {
      number: vehicle.resident.apartment.number,
      floor: vehicle.resident.apartment.floor,
    },
    building: {
      name: vehicle.resident.apartment.building.name,
    },
    vehicleCount: vehicle.resident.vehicles.length,
  });
});

// Enregistrement d'un vehicule pour un resident
vehiclesRouter.post("/", async (req, res) => {
  const { plate, brand, color, residentId } = req.body;
  if (!plate || !residentId) {
    return res.status(400).json({ error: "plate and residentId are required" });
  }

  const normalizedPlate = String(plate).trim().toUpperCase();

  const existing = await prisma.vehicle.findUnique({ where: { plate: normalizedPlate } });
  if (existing) {
    return res.status(409).json({ error: "Ce matricule est deja enregistre" });
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      plate: normalizedPlate,
      brand: brand || null,
      color: color || null,
      residentId: Number(residentId),
    },
  });

  const vehicleCount = await prisma.vehicle.count({ where: { residentId: Number(residentId) } });

  res.status(201).json({
    vehicle,
    vehicleCount,
    alert:
      vehicleCount > 1
        ? `Attention : ce resident possede maintenant ${vehicleCount} vehicules enregistres.`
        : null,
  });
});

vehiclesRouter.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.vehicle.delete({ where: { id } });
  res.status(204).send();
});

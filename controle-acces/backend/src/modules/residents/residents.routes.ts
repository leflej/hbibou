import { Router } from "express";
import { prisma } from "../../db.js";

export const residentsRouter = Router();

residentsRouter.get("/", async (_req, res) => {
  const residents = await prisma.resident.findMany({
    include: { apartment: { include: { building: true } }, vehicles: true },
    orderBy: { lastName: "asc" },
  });
  res.json(residents);
});

residentsRouter.post("/", async (req, res) => {
  const { firstName, lastName, phone, apartmentId } = req.body;
  if (!firstName || !lastName || !apartmentId) {
    return res.status(400).json({ error: "firstName, lastName and apartmentId are required" });
  }
  const resident = await prisma.resident.create({
    data: {
      firstName,
      lastName,
      phone: phone || null,
      apartmentId: Number(apartmentId),
    },
  });
  res.status(201).json(resident);
});

residentsRouter.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.resident.delete({ where: { id } });
  res.status(204).send();
});

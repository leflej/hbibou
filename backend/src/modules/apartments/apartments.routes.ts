import { Router } from "express";
import { prisma } from "../../db.js";

export const apartmentsRouter = Router();

apartmentsRouter.get("/", async (req, res) => {
  const buildingId = req.query.buildingId ? Number(req.query.buildingId) : undefined;
  const apartments = await prisma.apartment.findMany({
    where: buildingId ? { buildingId } : undefined,
    include: { building: true, residents: true },
    orderBy: [{ buildingId: "asc" }, { floor: "asc" }, { number: "asc" }],
  });
  res.json(apartments);
});

apartmentsRouter.post("/", async (req, res) => {
  const { number, floor, buildingId } = req.body;
  if (!number || floor === undefined || floor === null || !buildingId) {
    return res.status(400).json({ error: "number, floor and buildingId are required" });
  }
  const apartment = await prisma.apartment.create({
    data: { number: String(number), floor: Number(floor), buildingId: Number(buildingId) },
  });
  res.status(201).json(apartment);
});

apartmentsRouter.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.apartment.delete({ where: { id } });
  res.status(204).send();
});

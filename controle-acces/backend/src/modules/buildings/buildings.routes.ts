import { Router } from "express";
import { prisma } from "../../db.js";

export const buildingsRouter = Router();

buildingsRouter.get("/", async (_req, res) => {
  const buildings = await prisma.building.findMany({
    include: { apartments: true },
    orderBy: { name: "asc" },
  });
  res.json(buildings);
});

buildingsRouter.post("/", async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  const building = await prisma.building.create({ data: { name } });
  res.status(201).json(building);
});

buildingsRouter.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name } = req.body;
  const building = await prisma.building.update({ where: { id }, data: { name } });
  res.json(building);
});

buildingsRouter.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.building.delete({ where: { id } });
  res.status(204).send();
});

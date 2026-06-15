import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.vehicle.deleteMany();
  await prisma.resident.deleteMany();
  await prisma.apartment.deleteMany();
  await prisma.building.deleteMany();

  const buildingA = await prisma.building.create({ data: { name: "Immeuble A" } });
  const buildingB = await prisma.building.create({ data: { name: "Immeuble B" } });

  const apt101 = await prisma.apartment.create({
    data: { number: "101", floor: 1, buildingId: buildingA.id },
  });
  const apt205 = await prisma.apartment.create({
    data: { number: "205", floor: 2, buildingId: buildingA.id },
  });
  const apt302 = await prisma.apartment.create({
    data: { number: "302", floor: 3, buildingId: buildingB.id },
  });

  const fatima = await prisma.resident.create({
    data: {
      firstName: "Fatima",
      lastName: "El Amrani",
      phone: "0600000001",
      apartmentId: apt101.id,
    },
  });

  const youssef = await prisma.resident.create({
    data: {
      firstName: "Youssef",
      lastName: "Bennani",
      phone: "0600000002",
      apartmentId: apt205.id,
    },
  });

  const sara = await prisma.resident.create({
    data: {
      firstName: "Sara",
      lastName: "Idrissi",
      phone: "0600000003",
      apartmentId: apt302.id,
    },
  });

  await prisma.vehicle.create({
    data: { plate: "12345-A-67", brand: "Dacia", color: "Blanc", residentId: fatima.id },
  });

  // Youssef possede deux vehicules -> doit declencher une alerte
  await prisma.vehicle.create({
    data: { plate: "98765-B-12", brand: "Renault", color: "Gris", residentId: youssef.id },
  });
  await prisma.vehicle.create({
    data: { plate: "55555-C-09", brand: "Peugeot", color: "Noir", residentId: youssef.id },
  });

  await prisma.vehicle.create({
    data: { plate: "11111-D-22", brand: "Toyota", color: "Rouge", residentId: sara.id },
  });

  console.log("Seed termine.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

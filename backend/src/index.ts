import express from "express";
import cors from "cors";
import { buildingsRouter } from "./modules/buildings/buildings.routes.js";
import { apartmentsRouter } from "./modules/apartments/apartments.routes.js";
import { residentsRouter } from "./modules/residents/residents.routes.js";
import { vehiclesRouter } from "./modules/vehicles/vehicles.routes.js";
import { alertsRouter } from "./modules/alerts/alerts.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/buildings", buildingsRouter);
app.use("/api/apartments", apartmentsRouter);
app.use("/api/residents", residentsRouter);
app.use("/api/vehicles", vehiclesRouter);
app.use("/api/alerts", alertsRouter);

const port = Number(process.env.PORT) || 4000;

app.listen(port, () => {
  console.log(`Backend hbibou demarre sur http://localhost:${port}`);
});

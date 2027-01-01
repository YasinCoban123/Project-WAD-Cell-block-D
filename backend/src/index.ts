import "dotenv/config";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import homeRouter from "./routes/home.routes.js";
//import productRouter from "./routes/product.routes.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

import "reflect-metadata";
import { AppDataSource } from "./data-source.js";

import cors from "cors";
import projectRouter from "./routes/project.routes.js";
import machineRouter from "./routes/machine.routes.js";
import sessionRouter from "./routes/session.routes.js";
import toolRouter from "./routes/tool.routes.js";
import { seedMachines } from "./seeds/machines.js";
import authApiRouter from "./routes/auth.routes.js";
import loanRouter from "./routes/loan.routes.js";
import { seedTools } from './seeds/seedTools.js';
import { seedProjects } from './seeds/seedProject.js';
import { seedTools } from "./seeds/seedTools.js";
import bookingRouter from "./routes/booking.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

AppDataSource.initialize()
  .then(async () => {
    console.log("Database connected");
    await seedMachines();
    await seedTools();
    await seedProjects();

    app.use((req: Request, res: Response, next: NextFunction) => {
      console.log(`Request: ${req.method} ${req.url}`);
      next();
    });

    //app.use("/shop", productRouter);
    app.use(homeRouter);
    //app.use(productRouter);
    app.use("/api/projects", projectRouter);
    app.use("/api/machines", machineRouter);
    app.use("/api", sessionRouter);
    app.use("/api/tools", toolRouter);
    app.use("/api/auth", authApiRouter);
    app.use("/api/loans", loanRouter);
    app.use("/api", bookingRouter);

    app.use((req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, ".", "views", "404.html"));
    });

    app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
      console.error("Error:", err);
      res
        .status(err.status || 500)
        .send(err.message || "Internal Server Error");
    });

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });

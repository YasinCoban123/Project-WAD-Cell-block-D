import express from "express";
import type { Request, Response, NextFunction } from "express";
import homeRouter from "./routes/home.routes.js";
//import productRouter from "./routes/product.routes.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppDataSource } from "./data-source.js";
import projectRouter from "./routes/project.routes.js";
import machineRouter from "./routes/machine.routes.js";
import { seedMachines } from "./seeds/machines.js";
import authApiRouter from './routes/auth.routes.js';
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
const PORT = 3000;

await AppDataSource.initialize();
await seedMachines();

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`Request: ${req.method} ${req.url}`);
  next();
});
app.use(express.json());
//app.use("/shop", productRouter);
app.use(homeRouter);
//app.use(productRouter);
app.use(projectRouter);
app.use(machineRouter);
app.use(authApiRouter);
app.use((req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, ".", "views", "404.html"));
});
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

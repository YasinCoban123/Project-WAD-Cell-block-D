import 'dotenv/config';
import express from "express";
import type { Request, Response, NextFunction } from 'express';
import { seedCategories } from "./utils/seed.js";

import homeRouter from "./routes/home.routes.js"
import productRouter from "./routes/product.routes.js";

import path from "node:path";
import { fileURLToPath } from "node:url";

import "reflect-metadata";
import { AppDataSource } from "./data-source.js";

import cors from "cors";
import productApiRouter from "./routes/api/product.routes.js"

import authApiRouter from './routes/api/auth.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
const PORT = 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

AppDataSource.initialize()
 .then(async () => {
    console.log("Database connected");
    await seedCategories();

    app.use((req: Request, res: Response, next: NextFunction) => {
        console.log(`Request: ${req.method} ${req.url}`);
        next();
    })

    app.use(cors())

    app.use(homeRouter)

    app.use("/shop", productRouter)
    app.use("/api/products", productApiRouter)
    app.use("/api/auth", authApiRouter);

    app.use((req: Request, res: Response) => {
        res.sendFile(path.join(__dirname, ".", "views", "404.html"))
    });

    app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
        console.error("Error:", err);
        res.status(err.status || 500).send(err.message || "Internal Server Error");
    });

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });

    })
 .catch((error) => {
 console.error("Database connection failed:", error);
 });

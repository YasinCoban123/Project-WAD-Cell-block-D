import "reflect-metadata";
import { DataSource } from "typeorm";
import { Project } from "./entities/project.js";
import { Machine } from "./entities/machine.js";
export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "database.sqlite",
  synchronize: true,
  entities: [Project, Machine],
});

import "reflect-metadata";
import { DataSource } from "typeorm";
import { Project } from "./models/project.js";
import { Machine } from "./models/machine.js";
import { Tool } from "./models/tool.js";
import { User } from "./models/user.js";
import { Loan } from "./models/loan.js";
import { Session } from "./models/session.js";
import { Attendance } from "./models/attendance.js";
export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "database.sqlite",
  synchronize: true,
  entities: [Project, Machine, Tool, User, Loan, Session, Attendance],
});

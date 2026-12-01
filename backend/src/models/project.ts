import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import type { User } from "./user.js";

@Entity()
export class Project {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "simple-array" })
  tools!: string[];

  @Column({ type: "text" })
  webAddress!: string;

  @Column({ type: "float" })
  timePerTool!: number;

  @Column({ type: "text" })
  status!: "active" | "published";

  @ManyToOne("User", "projects")
  user!: User
}
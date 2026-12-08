import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import type { User } from "./user.js";
import type { Tool } from "./tool.js";

@Entity()
class Loan {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("datetime")
  loanDate!: Date;

  @Column("datetime", { nullable: true })
  returnDate?: Date | null;

  @ManyToOne("User", "loans", { onDelete: "CASCADE" })
  user!: User;

  @ManyToOne("Tool", "loans", { onDelete: "CASCADE" })
  tool!: Tool;
}
export {Loan}
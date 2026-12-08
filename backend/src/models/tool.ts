import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import type { Loan } from "./loan.js";

@Entity()
class Tool {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  name!: string;

  @Column("text")
  description!: string;

  @Column("text")
  condition!: string;

  @Column("text", {nullable: true})
  image?: string;

  @OneToMany("Loan", "tool")
  loans!: Loan[];
}
export {Tool}
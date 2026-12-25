import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Machine } from "./machine.js";
import { User } from "./user.js";

@Entity()
export class Session {
  @PrimaryGeneratedColumn()
  id!: number;
  @ManyToOne(() => Machine, { nullable: false })
  machine!: Machine;
  @ManyToOne(() => User, { nullable: false })
  leader!: User;

  @Column({ type: "datetime" })
  date!: Date;
  @Column({ type: "integer", default: 60 })
  durationMinutes!: number;
}

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Machine } from "./machine.js";
import { User } from "./user.js";

@Entity()
export class Booking {
  @PrimaryGeneratedColumn()
  id!: number;
  @ManyToOne(() => Machine, { nullable: false })
  machine!: Machine;

  @ManyToOne(() => User, { nullable: false })
  user!: User;

  @Column({ type: "datetime" })
  startTime!: Date;

  @Column({ type: "datetime" })
  endTime!: Date;
}

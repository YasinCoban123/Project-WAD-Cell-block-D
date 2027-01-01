import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

export enum MachineStatus {
  InService = "In service",
  OutOfService = "Out of service",
}
@Entity()
export class Machine {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "text" })
  type!: string;

  @Column({ type: "text" })
  status!: string;

  @Column({ type: "text", nullable: true })
  image!: string | null;
}

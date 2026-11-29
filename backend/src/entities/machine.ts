import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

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
}

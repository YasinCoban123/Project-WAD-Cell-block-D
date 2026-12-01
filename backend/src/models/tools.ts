import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity()
export class Tool {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "text" })
  Condition!: string;

  @Column({ type: "text" })
  image!: string;
}
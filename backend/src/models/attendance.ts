import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Unique,
} from "typeorm";
import { User } from "./user.js";
import { Session } from "./session.js";

@Entity()
@Unique(["user", "session"])
export class Attendance {
  @PrimaryGeneratedColumn()
  id!: number;
  @ManyToOne(() => User, { nullable: false })
  user!: User;
  @ManyToOne(() => Session, { nullable: false })
  session!: Session;
  @Column({ type: "boolean", default: false })
  confirmed!: boolean;
}

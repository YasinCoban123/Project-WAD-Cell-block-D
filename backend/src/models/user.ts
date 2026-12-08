import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import type { Project } from "./project.js";
import type { Loan } from "./loan.js";

@Entity()
class User {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    name!: string;

    @Column("text", { unique: true })
    email!: string;

    @Column("text")
    password_hash!: string;

    @Column("text")
    role!: string;

    @OneToMany("Project", "user")
    projects!: Project[];

    @OneToMany("Loan", "user")
    loans!: Loan[];

    constructor(name: string, email:string, password_hash :string, role:string){
        this.name = name;
        this.email = email;
        this.password_hash = password_hash;
        this.role = role;
    }
}

export {User}
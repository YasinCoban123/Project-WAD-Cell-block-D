import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Category } from "./Category.js";

@Entity()
class Product {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    name: string;

    @Column("text")
    description: string;

    @Column("real")
    price: number;

    // Relation: Many products belong to one category
    @ManyToOne(() => Category, (category) => category.products)
    category?: Category;

    constructor(n: string, d:string, p: number){
        this.name = n;
        this.description = d;
        this.price = p;
    }
}

export {Product}
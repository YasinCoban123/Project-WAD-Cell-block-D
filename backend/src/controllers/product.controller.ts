import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { AppDataSource } from "../data-source.js";

import type { Request, Response } from 'express';

import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const categoryRepository = AppDataSource.getRepository(Category)
const productRepository = AppDataSource.getRepository(Product)


async function showProducts(req: Request, res: Response) {
    const products: Product[] = await productRepository.find({relations: {category: true}});
    console.log(`Number of products found: ${products.length}`);
    res.render("products", { products: products });
}

function showAddProductsPage(req: Request, res: Response){
    res.render("add-product", { added: false });
}

async function handleddProductPage(req: Request, res: Response) {
    const product = req.body;
    if (product.name === "" || product.description === ""  || product.price === 0 || isNaN(product.price)){
        res.status(400).send("Product form invalid");
        return;
    }
    const newProduct = productRepository.create({
        name: product.name,
        description: product.description,
        price: Number(product.price)
        })
    
    const bookCategory =  await categoryRepository.findOneBy({name: "Books"})

    if (bookCategory) {
        newProduct.category = bookCategory;
    }
    const savedProduct = await productRepository.save(newProduct)
    console.log(`New product saved with id ${savedProduct.id}`)
    res.render("add-product", { message: "Product added" });

}

async function ShowSingleProduct(req: Request, res: Response) {
    const paramId = Number(req.params.id);
    if (isNaN(paramId)){
        res.status(400).send("Bad request");
        return;
    }
    const product = await productRepository.findOne({where: { id: paramId }, relations: {category: true}})
    if (!product) {
        res.status(404).send("Product not found");
        return;
    }
    res.render("product", { product: product})
    
}

export {showProducts, showAddProductsPage, handleddProductPage, ShowSingleProduct}
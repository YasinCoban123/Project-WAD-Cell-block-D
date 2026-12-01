import { Product } from "../../models/Product.js";
import { AppDataSource } from "../../data-source.js";
import { ILike } from "typeorm"

import type { Request, Response } from 'express';

const productRepository = AppDataSource.getRepository(Product)


async function getAllProducts(req:Request, res: Response) {
    const filters: any = {}
    if(req.query.categoryId){
        filters.category = {id: Number(req.query.categoryId)}
    }
    if(req.query.name){
        filters.name = ILike(`%${req.query.name}%`);
    }
    const allProducts =  await productRepository.find({where: filters, relations: {category: true}});
    res.json(allProducts)
}

async function getProduct(req: Request, res: Response) {
    const paramId = Number(req.params.id);
    if (isNaN(paramId)){
        res.status(400).json({message: "Bad request"});
        return;
    }
    const product = await productRepository.findOne({where: { id: paramId }, relations: {category: true}})
    if (!product) {
        res.status(404).json({message: "Product not found"});
        return;
    }
    console.log(product)
    res.json(product)    
}
async function addProduct(req: Request, res: Response) {
    const product = req.body;
    if (product.name === "" || product.description === ""  || product.price === 0 || isNaN(product.price)){
        res.status(400).json({message: "Product form invalid"});
        return;
    }
    const newProduct = productRepository.create({
        name: product.name,
        description: product.description,
        price: Number(product.price),
        })

    const savedProduct = await productRepository.save(newProduct)
    console.log(`New product saved with id ${savedProduct.id}`)
    res.status(201).json(savedProduct)

}

export {getAllProducts, getProduct, addProduct}
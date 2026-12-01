import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {showAddProductsPage, showProducts, handleddProductPage, ShowSingleProduct} from "../controllers/product.controller.js"

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.get("/products", showProducts);
router.get("/add-product", showAddProductsPage);
router.post("/add-product", handleddProductPage);
router.get("/product/:id", ShowSingleProduct);



export default router;
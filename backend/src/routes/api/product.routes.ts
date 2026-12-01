import express from "express";
import { getAllProducts } from "../../controllers/api/product.controller.js";
import { getProduct } from "../../controllers/api/product.controller.js";
import { addProduct } from "../../controllers/api/product.controller.js";
import { authenticateToken, requireAdmin } from "../../middleware/auth.middleware.js";


const router = express.Router();

router.use(authenticateToken);
router.get("/", getAllProducts);
router.get("/:id", getProduct);
router.post("/", requireAdmin, addProduct)


// 1. Public route (anyone can see)
// router.get("/info", getAllProducts);
// 2. Authenticated route (must be logged in)
// router.get("/products", authenticateToken, getAllProducts);
// 3. Admin only route (must be logged in AND be an admin) - chaining
// router.post("/products", authenticateToken, requireAdmin, createProduct);



export default router;
import { Router } from "express";
import { getAllLoans, getLoan, addLoan, returnLoan } from "../controllers/api/loan.controller.js";

const router = Router();

router.get("/", getAllLoans);
router.get("/:id", getLoan);
router.post("/", addLoan);
router.patch("/:id/return", returnLoan);

export default router;
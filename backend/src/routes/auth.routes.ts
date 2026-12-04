import express from "express";

import { loginUser, createNewUser } from "../controllers/api/auth.controller.js";

const router = express.Router();

router.post("/api/auth/login", loginUser);
router.post("/api/auth/register", createNewUser)

export default router;

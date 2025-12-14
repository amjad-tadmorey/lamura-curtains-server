import express from "express";
import { getSewingTypes, createSewingType } from "../controllers/sewingTypeController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET all
router.get("/", protect, getSewingTypes);

// POST new (optional)
router.post("/", protect, authorizeRoles('admin'), createSewingType);

export default router;

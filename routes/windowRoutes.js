import express from "express";
import { getWindows, createWindows } from "../controllers/windowController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getWindows);
router.post("/", protect, authorizeRoles('admin'), createWindows);

export default router;

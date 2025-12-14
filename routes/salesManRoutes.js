import express from "express";
import {
  createSalesMan,
  getSalesMen,
  getSalesManById,
  updateSalesMan,
  deleteSalesMan,
} from "../controllers/salesManController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles('admin'), createSalesMan);
router.get("/", protect, getSalesMen);
router.get("/:id", protect, authorizeRoles('admin'), getSalesManById);
router.put("/:id", protect, authorizeRoles('admin'), updateSalesMan);
router.delete("/:id", protect, authorizeRoles('admin'), deleteSalesMan);

export default router;

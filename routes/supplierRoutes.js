import express from "express";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierProducts,
  addProductsToSupplier,
  removeProductsFromSupplier,
} from "../controllers/supplierController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getSuppliers);
router.post("/", protect, authorizeRoles('admin'), createSupplier);
router.put("/:id", protect, authorizeRoles('admin'), updateSupplier);
router.delete("/:id", protect, authorizeRoles('admin'), deleteSupplier);

// Products management
router.get("/:id/products", protect, getSupplierProducts);
router.post("/:id/products", protect, authorizeRoles('admin'), addProductsToSupplier);
router.delete("/:id/products", protect, authorizeRoles('admin'), removeProductsFromSupplier);

export default router;

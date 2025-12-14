import express from "express";
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    updateProductDivisions,
    getAllSuppliersWithProducts,
    updateProductsSupplier,
    updateProductPrices,
} from "../controllers/productController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getProducts);
router.get("/:id", protect, getProductById);
router.post("/", protect, authorizeRoles('admin', 'store_keeper'), createProduct);
router.put("/:id", protect, authorizeRoles('admin', 'store_keeper'), updateProduct);
router.delete("/:id", protect, authorizeRoles('admin', 'store_keeper'), deleteProduct);

router.put("/:productId/divisions", protect, authorizeRoles('admin', 'store_keeper'), updateProductDivisions);
router.put("/update-prices/:id", protect, authorizeRoles('admin', 'store_keeper'), updateProductPrices);

router.get("/suppliers", protect, authorizeRoles('admin', 'store_keeper'), getAllSuppliersWithProducts);

router.put("/supplier", protect, authorizeRoles('admin', 'store_keeper'), updateProductsSupplier);

export default router;

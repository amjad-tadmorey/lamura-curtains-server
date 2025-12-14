import express from "express";
import {
    createPO,
    getAllPOs,
    getPOsByOrder,
    updatePO,
    deletePO,
} from "../controllers/purchaseOrderController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles('admin', 'store_keeper', 'sales'), createPO);
router.get("/", protect, authorizeRoles('admin', 'store_keeper', 'sales'), getAllPOs);
router.get("/order/:orderId", protect, authorizeRoles('admin', 'store_keeper', 'sales'), getPOsByOrder);
router.put("/:id", protect, authorizeRoles('admin', 'store_keeper', 'sales'), updatePO);
router.delete("/:id", protect, authorizeRoles('admin', 'store_keeper', 'sales'), deletePO);

export default router;

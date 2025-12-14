// routes/orderRoutes.js
import express from "express";
import {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    deleteOrder,
    updateProductStatus,
    updateOrderDeliveryDate,
    updateMultipleProductStatuses,
    addPayment,
    updateOrdersStatus,
    addOrderAttachments,
    addDiscountToOrder,
    generatePOs,
    removeOrderAttachment,
} from "../controllers/orderController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.put("/status", protect, authorizeRoles('admin', 'sales'), updateOrdersStatus);

router.post("/", protect, authorizeRoles('admin', 'sales'), createOrder);
router.get("/", protect, authorizeRoles('admin', 'sales', 'delivery_supervisor'), getOrders);
router.get("/:id", protect, authorizeRoles('admin', 'sales', 'delivery_supervisor'), getOrderById);
router.put("/:id", protect, authorizeRoles('admin', 'sales'), updateOrder);

router.put("/:orderId/products/:productId/status", protect, authorizeRoles('admin', 'sales', 'delivery_supervisor'), updateProductStatus);
router.patch("/:orderId/products/statuses", protect, authorizeRoles('admin', 'sales', 'delivery_supervisor'), updateMultipleProductStatuses);
router.patch("/:id/delivery-date", protect, authorizeRoles('admin', 'sales', 'delivery_supervisor'), updateOrderDeliveryDate);
router.post('/:orderId/payment', protect, authorizeRoles('admin', 'sales'), addPayment);
router.put("/:id/discount", protect, authorizeRoles('admin', 'sales'), addDiscountToOrder);

router.put("/:orderId/attachments", protect, authorizeRoles('admin', 'sales', 'delivery_supervisor'), addOrderAttachments);
router.put("/remove-attachment/:id", protect, authorizeRoles('admin', 'sales'), removeOrderAttachment);


router.put("/:id/generate-pos", protect, authorizeRoles('admin', 'sales'), generatePOs);




router.delete("/:id", deleteOrder);

export default router; // ✅ Use export default

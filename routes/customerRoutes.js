import express from "express";
import { getCustomers, createCustomer, getCustomerByPhone } from "../controllers/customerController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getCustomers);
router.post("/", protect, createCustomer);

// GET /api/customers?phone_number=0100000000
router.get("/customer", protect, getCustomerByPhone);

export default router;

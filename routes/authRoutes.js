import express from "express";
import {
    registerUser,
    loginUser,
    getUsers,
    deleteUser,
    getMe,
    updateUser,
    updateMe,
} from "../controllers/authController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", protect, authorizeRoles("admin"), registerUser);
router.post("/login", loginUser);
router.get("/users", protect, authorizeRoles("admin"), getUsers);
router.put("/users/:id", protect, authorizeRoles("admin"), updateUser);
router.delete("/users/:id", protect, authorizeRoles("admin"), deleteUser);

router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);


export default router;

import express from "express";
import {
    getShowRooms,
    getShowRoomById,
    createShowRoom,
    updateShowRoom,
    deleteShowRoom,
} from "../controllers/showRoomController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getShowRooms);
router.get("/:id", protect, getShowRoomById);
router.post("/", protect, authorizeRoles('admin'), createShowRoom);
router.put("/:id", protect, authorizeRoles('admin'), updateShowRoom);
router.delete("/:id", protect, authorizeRoles('admin'), deleteShowRoom);

export default router;

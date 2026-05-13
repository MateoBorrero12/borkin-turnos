import express from "express";
import {
  createService,
  getServiceById,
  getServices,
  toggleServiceStatus,
  updateService,
} from "../controllers/serviceController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/", getServices);

router.get("/:id", getServiceById);

router.post("/", authMiddleware, roleMiddleware("admin"), createService);

router.put("/:id", authMiddleware, roleMiddleware("admin"), updateService);

router.patch(
  "/:id/toggle-status",
  authMiddleware,
  roleMiddleware("admin"),
  toggleServiceStatus
);

export default router;
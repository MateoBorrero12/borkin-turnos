import express from "express";
import {
  cancelMyAppointment,
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, roleMiddleware("cliente"), createAppointment);

router.get("/", authMiddleware, roleMiddleware("admin"), getAllAppointments);

router.get("/my", authMiddleware, roleMiddleware("cliente"), getMyAppointments);

router.put(
  "/:id/status",
  authMiddleware,
  roleMiddleware("admin"),
  updateAppointmentStatus
);

router.put(
  "/:id/cancel",
  authMiddleware,
  roleMiddleware("cliente"),
  cancelMyAppointment
);

export default router;
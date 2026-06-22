const express = require("express");
const router = express.Router();

const {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentsController");

const { validateAppointment, validateIdParam } = require("../middleware/validation");

// GET /api/appointments
router.get("/", getAllAppointments);

// GET /api/appointments/:id
router.get("/:id", validateIdParam, getAppointmentById);

// POST /api/appointments
router.post("/", validateAppointment({ partial: false }), createAppointment);

// PUT /api/appointments/:id
router.put("/:id", validateIdParam, validateAppointment({ partial: true }), updateAppointment);

// DELETE /api/appointments/:id
router.delete("/:id", validateIdParam, deleteAppointment);

module.exports = router;

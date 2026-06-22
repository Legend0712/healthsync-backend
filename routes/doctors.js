const express = require("express");
const router = express.Router();

const { getAllDoctors, getDoctorById } = require("../controllers/doctorsController");
const { validateIdParam } = require("../middleware/validation");

// GET /api/doctors
router.get("/", getAllDoctors);

// GET /api/doctors/:id
router.get("/:id", validateIdParam, getDoctorById);

module.exports = router;

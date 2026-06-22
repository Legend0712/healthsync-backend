const { readJSON } = require("../utils/jsonStore");
const { sendSuccess } = require("../utils/response");
const ApiError = require("../utils/ApiError");

/**
 * GET /api/doctors
 * Returns the full list of doctors. Supports optional filtering
 * via ?specialization= query param for convenience.
 */
async function getAllDoctors(req, res, next) {
  try {
    const doctors = await readJSON("doctors.json");
    const { specialization } = req.query;

    const result = specialization
      ? doctors.filter(
          (doc) => doc.specialization.toLowerCase() === String(specialization).toLowerCase()
        )
      : doctors;

    sendSuccess(res, {
      statusCode: 200,
      message: "Doctors retrieved successfully.",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/doctors/:id
 * Returns a single doctor by numeric ID, or 404 if not found.
 */
async function getDoctorById(req, res, next) {
  try {
    const doctors = await readJSON("doctors.json");
    const doctor = doctors.find((doc) => doc.id === req.params.id);

    if (!doctor) {
      throw new ApiError(404, `Doctor with ID ${req.params.id} was not found.`);
    }

    sendSuccess(res, {
      statusCode: 200,
      message: "Doctor retrieved successfully.",
      data: doctor,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllDoctors, getDoctorById };

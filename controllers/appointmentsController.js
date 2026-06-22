const { readJSON, writeJSON } = require("../utils/jsonStore");
const { sendSuccess } = require("../utils/response");
const ApiError = require("../utils/ApiError");

const FILE = "appointments.json";

/**
 * Computes the next auto-increment ID based on the highest existing ID.
 * Avoids ID collisions after deletions (unlike using array length).
 */
function getNextId(appointments) {
  if (appointments.length === 0) return 1;
  return Math.max(...appointments.map((a) => a.id)) + 1;
}

/**
 * GET /api/appointments
 * Returns all appointments. Supports optional ?doctorId= filtering.
 */
async function getAllAppointments(req, res, next) {
  try {
    const appointments = await readJSON(FILE);
    const { doctorId } = req.query;

    const result = doctorId
      ? appointments.filter((a) => a.doctorId === Number(doctorId))
      : appointments;

    sendSuccess(res, {
      statusCode: 200,
      message: "Appointments retrieved successfully.",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/appointments/:id
 * Returns a single appointment by ID, or 404 if not found.
 */
async function getAppointmentById(req, res, next) {
  try {
    const appointments = await readJSON(FILE);
    const appointment = appointments.find((a) => a.id === req.params.id);

    if (!appointment) {
      throw new ApiError(404, `Appointment with ID ${req.params.id} was not found.`);
    }

    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment retrieved successfully.",
      data: appointment,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/appointments
 * Creates a new appointment. Body is pre-validated by the
 * validateAppointment middleware before this controller runs.
 */
async function createAppointment(req, res, next) {
  try {
    const { name, email, doctorId, appointmentDate } = req.body;
    const appointments = await readJSON(FILE);

    const newAppointment = {
      id: getNextId(appointments),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      doctorId,
      appointmentDate,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    appointments.push(newAppointment);
    await writeJSON(FILE, appointments);

    sendSuccess(res, {
      statusCode: 201,
      message: "Appointment created successfully.",
      data: newAppointment,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/appointments/:id
 * Updates an existing appointment. Only fields provided in the
 * request body are changed; everything else is preserved.
 */
async function updateAppointment(req, res, next) {
  try {
    const appointments = await readJSON(FILE);
    const index = appointments.findIndex((a) => a.id === req.params.id);

    if (index === -1) {
      throw new ApiError(404, `Appointment with ID ${req.params.id} was not found.`);
    }

    const { name, email, doctorId, appointmentDate, status } = req.body;
    const existing = appointments[index];

    const updated = {
      ...existing,
      ...(name !== undefined && { name: name.trim() }),
      ...(email !== undefined && { email: email.trim().toLowerCase() }),
      ...(doctorId !== undefined && { doctorId }),
      ...(appointmentDate !== undefined && { appointmentDate }),
      ...(status !== undefined && { status }),
      updatedAt: new Date().toISOString(),
    };

    appointments[index] = updated;
    await writeJSON(FILE, appointments);

    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment updated successfully.",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/appointments/:id
 * Deletes an appointment. Returns 204 No Content on success.
 */
async function deleteAppointment(req, res, next) {
  try {
    const appointments = await readJSON(FILE);
    const index = appointments.findIndex((a) => a.id === req.params.id);

    if (index === -1) {
      throw new ApiError(404, `Appointment with ID ${req.params.id} was not found.`);
    }

    appointments.splice(index, 1);
    await writeJSON(FILE, appointments);

    // 204 No Content: no response body per HTTP spec.
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};

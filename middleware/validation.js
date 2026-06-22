const ApiError = require("../utils/ApiError");
const { readJSON } = require("../utils/jsonStore");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates the body of an appointment create/update request.
 * - On POST (create): all fields are required.
 * - On PUT (update): fields are optional individually, but any field
 *   present must pass its own validation rule, and at least one
 *   updatable field must be provided.
 *
 * Collects ALL validation errors (rather than failing on the first one)
 * so the client gets a complete picture in a single 400 response.
 */
function validateAppointment({ partial = false } = {}) {
  return async (req, res, next) => {
    try {
      const { name, email, doctorId, appointmentDate, status } = req.body || {};
      const errors = [];

      const hasName = name !== undefined && name !== null;
      const hasEmail = email !== undefined && email !== null;
      const hasDoctorId = doctorId !== undefined && doctorId !== null;
      const hasDate = appointmentDate !== undefined && appointmentDate !== null;
      const hasStatus = status !== undefined && status !== null;

      // --- Required-field checks (skipped per-field on partial/PUT updates) ---
      if (!partial || hasName) {
        if (typeof name !== "string" || name.trim().length < 3) {
          errors.push("Name is required and must contain at least 3 characters.");
        }
      }

      if (!partial || hasEmail) {
        if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
          errors.push("A valid email address is required.");
        }
      }

      if (!partial || hasDoctorId) {
        const doctorIdNum = Number(doctorId);
        if (doctorId === undefined || doctorId === null || Number.isNaN(doctorIdNum)) {
          errors.push("Doctor ID is required and must be a number.");
        } else {
          const doctors = await readJSON("doctors.json");
          const doctorExists = doctors.some((doc) => doc.id === doctorIdNum);
          if (!doctorExists) {
            errors.push(`Doctor ID ${doctorId} does not exist.`);
          }
        }
      }

      if (!partial || hasDate) {
        if (typeof appointmentDate !== "string" || appointmentDate.trim() === "") {
          errors.push("Appointment date is required and cannot be empty.");
        } else if (Number.isNaN(Date.parse(appointmentDate))) {
          errors.push("Appointment date must be a valid date (e.g. 2026-07-01).");
        }
      }

      const ALLOWED_STATUSES = ["confirmed", "cancelled", "completed"];
      if (hasStatus) {
        if (typeof status !== "string" || !ALLOWED_STATUSES.includes(status.toLowerCase())) {
          errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`);
        } else {
          req.body.status = status.toLowerCase();
        }
      }

      if (partial && !hasName && !hasEmail && !hasDoctorId && !hasDate && !hasStatus) {
        errors.push("At least one field (name, email, doctorId, appointmentDate, status) must be provided.");
      }

      if (errors.length > 0) {
        throw new ApiError(400, "Validation failed.", errors);
      }

      // Normalize doctorId to a number for downstream controllers.
      if (hasDoctorId) {
        req.body.doctorId = Number(doctorId);
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Validates that an :id route param is a positive integer.
 * Used by GET/PUT/DELETE single-resource routes.
 */
function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new ApiError(400, `Invalid ID parameter: "${req.params.id}". ID must be a positive integer.`));
  }
  req.params.id = id;
  next();
}

module.exports = { validateAppointment, validateIdParam };

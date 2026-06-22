require("dotenv").config();

const express = require("express");
const cors = require("cors");

const doctorsRouter = require("./routes/doctors");
const appointmentsRouter = require("./routes/appointments");
const { notFoundHandler, globalErrorHandler } = require("./middleware/errorHandler");
const { sendSuccess } = require("./utils/response");

const app = express();
const PORT = process.env.PORT || 5000;

/* ----------------------------- Core middleware ---------------------------- */

// CORS: origin list is configurable via .env (CORS_ORIGIN=*  or a comma-separated list)
const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(
  cors({
    origin: corsOrigin === "*" ? "*" : corsOrigin.split(",").map((o) => o.trim()),
  })
);

// Parse incoming JSON request bodies.
app.use(express.json());

// Lightweight request logger (method + path + status + duration).
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

/* --------------------------------- Routes --------------------------------- */

// Health check / root endpoint — useful for uptime checks and a quick sanity test.
app.get("/", (req, res) => {
  sendSuccess(res, {
    statusCode: 200,
    message: "HealthSync API is running.",
    data: {
      service: "healthsync-backend",
      version: require("./package.json").version,
      endpoints: {
        doctors: "/api/doctors",
        appointments: "/api/appointments",
      },
    },
  });
});

app.use("/api/doctors", doctorsRouter);
app.use("/api/appointments", appointmentsRouter);

/* ---------------------------- Error handling ------------------------------ */

// 404 handler — catches any unmatched route.
app.use(notFoundHandler);

// Centralized error handler — must be registered last.
app.use(globalErrorHandler);

/* ---------------------------------------------------------------------------
   Start server only when this file is run directly (not when required by
   a test suite), so the app can also be imported for integration testing.
----------------------------------------------------------------------------*/
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`HealthSync API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;

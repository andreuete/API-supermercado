require("./config/env");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const env = require("./config/env");
const assistantRoutes = require("./routes/assistant.routes");
const { notFound, errorHandler } = require("./utils/errorHandler");

const app = express();

app.use(helmet());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error("Origen no permitido por CORS");
    error.statusCode = 403;
    return callback(error);
  }
}));
app.use(express.json({ limit: "32kb" }));

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Asistente de productos funcionando correctamente" });
});

app.use("/api/assistant", assistantRoutes);
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`Supermarket AI Backend escuchando en http://localhost:${env.port}`);
  });
}

module.exports = app;

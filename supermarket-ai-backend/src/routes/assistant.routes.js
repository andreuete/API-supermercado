const express = require("express");
const { rateLimit } = require("express-rate-limit");
const controller = require("../controllers/assistant.controller");
const { validateBody } = require("../middlewares/validate.middleware");
const { chatRequestSchema } = require("../schemas/chat.schema");

const router = express.Router();
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Has enviado demasiadas consultas. Inténtalo de nuevo en un minuto."
  }
});

router.post("/chat", chatLimiter, validateBody(chatRequestSchema), controller.chat);

module.exports = router;

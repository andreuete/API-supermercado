const assistantService = require("../services/assistant.service");

async function chat(req, res, next) {
  try {
    const data = await assistantService.generateProductAnswer(req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

module.exports = { chat };

const env = require("../config/env");
const HttpError = require("../utils/httpError");

const REQUEST_TIMEOUT_MS = 120000;

async function createChatCompletion(messages) {
  if (!env.ollamaModel) {
    throw new HttpError("Falta configurar OLLAMA_MODEL en el backend", 503);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${env.ollamaBaseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.ollamaModel,
        messages,
        stream: false,
        options: {
          temperature: 0.4,
          num_predict: 500
        }
      }),
      signal: controller.signal
    });

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new HttpError("Ollama devolvió una respuesta no válida", 502);
    }

    if (!response.ok) {
      if (response.status === 404) {
        throw new HttpError(`Ollama no encuentra el modelo "${env.ollamaModel}". Descárgalo con ollama pull ${env.ollamaModel}.`, 503);
      }
      throw new HttpError("Ollama no pudo completar la consulta", 502);
    }

    const content = payload.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new HttpError("Ollama no devolvió una respuesta", 502);
    }

    return content.trim();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (controller.signal.aborted) {
      throw new HttpError("Ollama tardó demasiado en responder", 504);
    }
    throw new HttpError(`No se pudo conectar con Ollama en ${env.ollamaBaseUrl}`, 503);
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { createChatCompletion };

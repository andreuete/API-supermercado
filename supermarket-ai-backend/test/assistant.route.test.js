const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");
const app = require("../src/app");
const env = require("../src/config/env");

function postJson(port, path, body) {
  return new Promise((resolve, reject) => {
    const request = http.request({
      hostname: "127.0.0.1",
      port,
      path,
      method: "POST",
      headers: { "Content-Type": "application/json" }
    }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        resolve({
          statusCode: response.statusCode,
          body: JSON.parse(Buffer.concat(chunks).toString())
        });
      });
    });

    request.on("error", reject);
    request.end(JSON.stringify(body));
  });
}

test("POST /api/assistant/chat valida la ficha y consulta Ollama", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const originalFetch = global.fetch;
  const originalModel = env.ollamaModel;
  const originalBaseUrl = env.ollamaBaseUrl;
  let ollamaRequest;

  env.ollamaModel = "qwen2.5-coder:7b";
  env.ollamaBaseUrl = "http://127.0.0.1:11434";
  global.fetch = async (url, options) => {
    ollamaRequest = { url, options, body: JSON.parse(options.body) };
    return {
      ok: true,
      status: 200,
      json: async () => ({ message: { role: "assistant", content: "Tiene formato de 1 L." } })
    };
  };

  t.after(() => {
    global.fetch = originalFetch;
    env.ollamaBaseUrl = originalBaseUrl;
    env.ollamaModel = originalModel;
  });

  const result = await postJson(server.address().port, "/api/assistant/chat", {
    product: {
      name: "Leche entera",
      description: "Leche UHT",
      variants: [{ price: 1.15, stock: 12, is_active: true, sku: "INTERNAL-SKU" }]
    },
    question: "¿Qué formato tiene?"
  });

  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.body, { success: true, data: { answer: "Tiene formato de 1 L." } });
  assert.equal(ollamaRequest.url, "http://127.0.0.1:11434/api/chat");
  assert.equal(ollamaRequest.body.model, "qwen2.5-coder:7b");
  assert.equal(ollamaRequest.body.stream, false);
  assert.equal(ollamaRequest.options.headers.Authorization, undefined);
  assert.equal(JSON.stringify(ollamaRequest.body.messages).includes("INTERNAL-SKU"), false);

  const invalidResult = await postJson(server.address().port, "/api/assistant/chat", {
    product: { name: "Leche" },
    question: ""
  });
  assert.equal(invalidResult.statusCode, 400);
});

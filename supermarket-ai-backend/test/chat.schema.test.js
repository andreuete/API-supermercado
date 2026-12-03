const test = require("node:test");
const assert = require("node:assert/strict");
const { chatRequestSchema } = require("../src/schemas/chat.schema");

test("valida la petición y elimina campos de producto que no usa el asistente", () => {
  const result = chatRequestSchema.safeParse({
    product: {
      name: "Leche entera",
      description: "Leche UHT",
      extra: "no se debe usar",
      variants: [{ price: 1.15, stock: 12, is_active: true, sku: "NO-NECESARIO" }]
    },
    question: "¿Qué precio tiene?",
    extra: "ignorado"
  });

  assert.equal(result.success, true);
  assert.equal("extra" in result.data.product, false);
  assert.equal("sku" in result.data.product.variants[0], false);
  assert.deepEqual(result.data.history, []);
});

test("rechaza preguntas vacías y contenido fuera de los límites", () => {
  const result = chatRequestSchema.safeParse({
    product: { name: "Leche" },
    question: " "
  });

  assert.equal(result.success, false);
});

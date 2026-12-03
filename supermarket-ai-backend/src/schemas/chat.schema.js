const { z } = require("zod");

const referenceSchema = z.union([
  z.string().trim().max(100),
  z.object({ name: z.string().trim().max(100) })
]);

const variantSchema = z.object({
  price: z.number().finite().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  attributes: z.record(
    z.string(),
    z.union([z.string().max(200), z.number().finite(), z.boolean()])
  ).optional(),
  is_active: z.boolean().optional(),
  deleted_at: z.union([z.string(), z.null()]).optional()
});

const chatRequestSchema = z.object({
  product: z.object({
    name: z.string().trim().min(1).max(150),
    description: z.string().max(2000).optional().default(""),
    brand: referenceSchema.optional(),
    category: referenceSchema.optional(),
    variants: z.array(variantSchema).max(20).optional().default([])
  }),
  question: z.string().trim().min(1).max(1000),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(1000)
  })).max(8).optional().default([])
});

module.exports = { chatRequestSchema };

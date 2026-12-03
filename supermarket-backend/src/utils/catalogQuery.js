const mongoose = require("mongoose");
const Category = require("../models/category.model");

const catalogKeys = new Set([
  "category",
  "brand",
  "q",
  "search",
  "minPrice",
  "maxPrice",
  "min_price",
  "max_price",
  "page",
  "pageSize",
  "limit",
  "sort"
]);

function  queryValues(value, key) {
  if (value === undefined || value === null || value === "") return [];
  const values = Array.isArray(value) ? value : [value];
  return values.flatMap((item) => {
    if (typeof item !== "string") {
      const error = new Error(`El parámetro ${key} debe ser texto`);
      error.statusCode = 400;
      throw error;
    }
    if (item.length > 100) {
      const error = new Error(`El parámetro ${key} no puede superar 100 caracteres`);
      error.statusCode = 400;
      throw error;
    }

    return item.split(",").map((part) => part.trim()).filter(Boolean);
  });
}

function readPrice(value, key) {
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string" || !/^\d+(?:\.\d{1,2})?$/.test(value)) {
    const error = new Error(`El parámetro ${key} debe ser un precio válido`);
    error.statusCode = 400;
    throw error;
  }
  return Number(value);
}

function readInteger(value, key, fallback, maximum) {
  if (value === undefined || value === "") return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    const error = new Error(`El parámetro ${key} debe ser un número entero`);
    error.statusCode = 400;
    throw error;
  }

  const parsed = Number(value);
  if (parsed < 1 || parsed > maximum) {
    const error = new Error(`El parámetro ${key} debe estar entre 1 y ${maximum}`);
    error.statusCode = 400;
    throw error;
  }
  return parsed;
}

function exactMatchCondition(path, values) {
  const ids = [];
  const names = [];
  values.forEach((value) => {
    if (mongoose.Types.ObjectId.isValid(value)) ids.push(new mongoose.Types.ObjectId(value));
    else names.push(new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"));
  });

  const conditions = [];
  if (ids.length) conditions.push({ [`${path}.id`]: { $in: ids } });
  if (names.length) {
    conditions.push(
      { [`${path}.slug`]: { $in: names } },
      { [`${path}.name`]: { $in: names } }
    );
  }
  return conditions.length === 1 ? conditions[0] : { $or: conditions };
}

async function categoryMatchCondition(values) {
  const ids = new Set();
  const unresolvedNames = [];
  const categories = await Category.find({})
    .select("_id parent_id name slug")
    .lean();
  const byId = new Map(categories.map((category) => [category._id.toString(), category]));
  const childrenByParent = new Map();

  categories.forEach((category) => {
    if (!category.parent_id) return;
    const parentId = category.parent_id.toString();
    if (!childrenByParent.has(parentId)) childrenByParent.set(parentId, []);
    childrenByParent.get(parentId).push(category._id.toString());
  });

  values.forEach((value) => {
    let category = null;

    if (mongoose.Types.ObjectId.isValid(value)) {
      category = byId.get(value);
    } else {
      const normalizedValue = value.trim().toLowerCase();
      category = categories.find((item) =>
        item.slug?.toLowerCase() === normalizedValue ||
        item.name?.trim().toLowerCase() === normalizedValue
      );
    }

    if (!category) {
      unresolvedNames.push(value);
      return;
    }

    const frontier = [category._id.toString()];
    while (frontier.length) {
      const id = frontier.shift();
      if (ids.has(id)) continue;
      ids.add(id);
      frontier.push(...(childrenByParent.get(id) || []));
    }
  });

  const conditions = [];
  if (ids.size) {
    conditions.push({ "category.id": { $in: [...ids].map((id) => new mongoose.Types.ObjectId(id)) } });
  }
  if (unresolvedNames.length) {
    conditions.push(exactMatchCondition("category", unresolvedNames));
  }

  if (!conditions.length) return {};
  return conditions.length === 1 ? conditions[0] : { $or: conditions };
}

function partialSearchCondition(search) {
  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(escapedSearch, "i");

  return {
    $or: [
      { name: pattern },
      { slug: pattern },
      { description: pattern },
      { "category.name": pattern },
      { "category.slug": pattern },
      { "brand.name": pattern },
      { "brand.slug": pattern },
      { "variants.sku": pattern }
    ]
  };
}

function hasCatalogQuery(query = {}) {
  return Object.keys(query).some((key) => catalogKeys.has(key));
}

async function buildCatalogQuery(query = {}, { activeOnly = false } = {}) {
  const conditions = [];
  if (activeOnly) conditions.push({ is_active: true, deleted_at: null });

  const categories = queryValues(query.category, "category");
  if (categories.length) conditions.push(await categoryMatchCondition(categories));

  const brands = queryValues(query.brand, "brand");
  if (brands.length) conditions.push(exactMatchCondition("brand", brands));

  const search = queryValues(query.q ?? query.search, "q").join(" ").slice(0, 100).trim();
  if (search) conditions.push(partialSearchCondition(search));

  const minPrice = readPrice(query.minPrice ?? query.min_price, "minPrice");
  const maxPrice = readPrice(query.maxPrice ?? query.max_price, "maxPrice");
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    const error = new Error("El precio mínimo no puede superar al precio máximo");
    error.statusCode = 400;
    throw error;
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const price = {};
    if (minPrice !== undefined) price.$gte = minPrice;
    if (maxPrice !== undefined) price.$lte = maxPrice;
    conditions.push({ variants: { $elemMatch: { price } } });
  }

  const page = readInteger(query.page, "page", 1, 1000000);
  const pageSize = readInteger(query.pageSize ?? query.limit, "pageSize", 12, 100);
  const sortOptions = {
    newest: { created_at: -1, _id: -1 },
    price_asc: { "variants.price": 1, _id: 1 },
    price_desc: { "variants.price": -1, _id: -1 },
    name_asc: { name: 1, _id: 1 }
  };
  const sort = query.sort === undefined ? sortOptions.newest : sortOptions[query.sort];
  if (!sort) {
    const error = new Error("El parámetro sort no es válido");
    error.statusCode = 400;
    throw error;
  }

  return {
    filter: conditions.length ? { $and: conditions } : {},
    page,
    pageSize,
    sort
  };
}

module.exports = { buildCatalogQuery, hasCatalogQuery };

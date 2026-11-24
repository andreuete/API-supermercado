const Product = require("../models/product.model");
const { generateSlug } = require("../models/product.model");
const { generateSku } = require("../utils/sku");

class ProductRepository {
  async create(data) {
    const productData = { ...data };
    if (!productData.slug && productData.name) {
      productData.slug = generateSlug(productData.name);
    } else if (productData.slug) {
      productData.slug = generateSlug(productData.slug);
    }
    productData.variants = (productData.variants || []).map((variant) => ({
      ...variant,
      sku: variant.sku?.trim() || generateSku(productData.category?.name, productData.name)
    }));
    return Product.create(productData);
  }

  async findAll(filter = {}) {
    return Product.find(filter).sort({ created_at: -1, _id: -1 });
  }

  async findById(id) {
    return Product.findById(id);
  }

  async findBySlug(slug) {
    return Product.findOne({ slug });
  }

  async findActiveBySlug(slug) {
    return Product.findOne({ slug, is_active: true, deleted_at: null });
  }

  async findActive() {
    return Product.find({ is_active: true, deleted_at: null }).sort({ created_at: -1, _id: -1 });
  }

  async findCatalog(filter, { page, pageSize, sort }) {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(pageSize).lean(),
      Product.countDocuments(filter)
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    };
  }

  async updateById(id, data) {
    const updateData = { ...data };
    if (updateData.name && !updateData.slug) {
      updateData.slug = generateSlug(updateData.name);
    } else if (updateData.slug) {
      updateData.slug = generateSlug(updateData.slug);
    }

    return Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });
  }

  async softDelete(id) {
    return Product.findByIdAndUpdate(
      id,
      {
        deleted_at: new Date(),
        is_active: false
      },
      {
        new: true,
        runValidators: true
      }
    );
  }

  async restoreDeleted(id) {
    return Product.findByIdAndUpdate(
      id,
      {
        deleted_at: null,
        is_active: true
      },
      {
        new: true,
        runValidators: true
      }
    );
  }

  async changeStatus(id, status) {
    return Product.findByIdAndUpdate(
      id,
      {
        status
      },
      {
        new: true,
        runValidators: true
      }
    );
  }

  async setIsActive(id, is_active) {
    return Product.findByIdAndUpdate(
      id,
      {
        is_active
      },
      {
        new: true,
        runValidators: true
      }
    );
  }
}

module.exports = new ProductRepository();

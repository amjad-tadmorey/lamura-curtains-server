import Product from "../models/Product.js";

// @desc Get all products
// @route GET /api/products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single product
// @route GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Create new product
// @route POST /api/products
export const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    const saved = await product.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc Update product
// @route PUT /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


// Update product divisions
export const updateProductDivisions = async (req, res) => {
  try {
    const { productId } = req.params;
    const { type, divisions } = req.body;

    if (!["product_divisions", "damaged_product_divisions"].includes(type)) {
      return res.status(400).json({ error: "Invalid type" });
    }
    if (!Array.isArray(divisions)) {
      return res.status(400).json({ error: "Divisions must be an array" });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    // Dynamically update the correct field
    product[type] = divisions;

    await product.save({ validateBeforeSave: false });
    res.json({ message: "Product divisions updated successfully", product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateProductPrices = async (req, res) => {
  try {
    const { id } = req.params;
    const { price_before_discount, price_after_discount } = req.body;

    if (price_before_discount == null || price_after_discount == null) {
      return res.status(400).json({ message: "Both prices are required" });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { price_before_discount, price_after_discount },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Prices updated successfully", product: updatedProduct });
  } catch (error) {
    res.status(500).json({ message: "Error updating product prices", error: error.message });
  }
};


// Get all suppliers and their products
export const getAllSuppliersWithProducts = async (req, res) => {
  try {
    // Aggregate products by supplier
    const suppliers = await Product.aggregate([
      {
        $group: {
          _id: "$supplier",
          products: { $push: { _id: "$_id", name: "$name", sapID: "$sapID", type: "$type" } },
        },
      },
      { $sort: { _id: 1 } }, // optional: sort suppliers alphabetically
    ]);

    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ message: "Error fetching suppliers", error: err.message });
  }
};

// Update multiple products to belong to a supplier
export const updateProductsSupplier = async (req, res) => {
  try {
    const { productIds, supplier } = req.body;
    if (!Array.isArray(productIds) || productIds.length === 0 || !supplier) {
      return res.status(400).json({ message: "Invalid request data" });
    }

    await Product.updateMany(
      { _id: { $in: productIds } },
      { $set: { supplier } }
    );

    res.json({ message: "Products updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error updating products", error: err.message });
  }
};

// @desc Delete product
export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

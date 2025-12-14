import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";

// CRUD
export const getSuppliers = async (req, res) => {
    const suppliers = await Supplier.find().sort({ name: 1 });
    res.json(suppliers);
};

export const createSupplier = async (req, res) => {
    const supplier = await Supplier.create(req.body);
    res.status(201).json(supplier);
};

export const updateSupplier = async (req, res) => {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(supplier);
};

export const deleteSupplier = async (req, res) => {
    // Optional: remove supplier reference from products
    await Product.updateMany({ supplier: req.params.id }, { $unset: { supplier: "" } });
    await Supplier.findByIdAndDelete(req.params.id);
    res.json({ message: "Supplier deleted" });
};

// Products linked to supplier
export const getSupplierProducts = async (req, res) => {
    const products = await Product.find({ supplier: req.params.id });
    res.json(products);
};

// Add products to supplier
export const addProductsToSupplier = async (req, res) => {
    const { productIds } = req.body;

    // Ensure none are already assigned
    const existing = await Product.find({ _id: { $in: productIds }, supplier: { $ne: null } });
    if (existing.length > 0)
        return res.status(400).json({ message: "Some products are already assigned to a supplier" });

    await Product.updateMany({ _id: { $in: productIds } }, { supplier: req.params.id });
    res.json({ message: "Products added to supplier" });
};

// Remove products from supplier
export const removeProductsFromSupplier = async (req, res) => {
    const { productIds } = req.body;
    await Product.updateMany({ _id: { $in: productIds }, supplier: req.params.id }, { $unset: { supplier: "" } });
    res.json({ message: "Products removed from supplier" });
};

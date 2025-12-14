import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        type: {
            type: String,
            enum: ["roll", "fabric", "accessory", "rail", "oima", "cleat"],
            required: true,
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
        sapID: {
            type: String,
            unique: true,
            trim: true,
        },
        product_divisions: [
            {
                type: Number,
            },
        ],
        damaged_product_divisions: [
            {
                type: Number,
            },
        ],
        price_before_discount: {
            type: Number,
            required: true,
        },
        price_after_discount: {
            type: Number,
            required: true,
        },
        supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
        supplying_type: {
            type: String,
            enum: ["by_order", "ready"],
            required: true,
        }
    },
    { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
export default Product;

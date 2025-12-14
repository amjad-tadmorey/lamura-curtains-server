// models/PurchaseOrder.js
import mongoose from "mongoose";

const poItemSchema = new mongoose.Schema({
    room_name: String,
    product_name: String,
    sapID: String,
    qty: Number,
    supplier: String,
});

const purchaseOrderSchema = new mongoose.Schema(
    {
        order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
        supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
        status: { type: String, default: "pending" },
        items: [poItemSchema],
        total_qty: Number,
    },
    { timestamps: true }
);

export default mongoose.model("PurchaseOrder", purchaseOrderSchema);

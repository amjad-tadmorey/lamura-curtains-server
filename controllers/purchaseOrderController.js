import PurchaseOrder from "../models/PurchaseOrder.js";

// Create PO (optional, if needed)
export const createPO = async (req, res) => {
    try {
        const { order, supplier, items } = req.body;
        if (!order || !supplier || !items) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const total_qty = items.reduce((sum, i) => sum + i.qty, 0);

        const po = await PurchaseOrder.create({
            order,
            supplier,
            items,
            total_qty,
        });

        res.status(201).json(po);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Get all POs
export const getAllPOs = async (req, res) => {
    try {
        const pos = await PurchaseOrder.find().populate("supplier").populate("order");
        res.json(pos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Get POs by Order ID
export const getPOsByOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const pos = await PurchaseOrder.find({ order: orderId }).populate("supplier");
        res.json(pos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Update PO (optional)
export const updatePO = async (req, res) => {
    try {
        const { id } = req.params;
        const po = await PurchaseOrder.findByIdAndUpdate(id, req.body, { new: true });
        if (!po) return res.status(404).json({ message: "PO not found" });
        res.json(po);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Delete PO
export const deletePO = async (req, res) => {
    try {
        const { id } = req.params;
        const po = await PurchaseOrder.findByIdAndDelete(id);
        if (!po) return res.status(404).json({ message: "PO not found" });
        res.json({ message: "PO deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

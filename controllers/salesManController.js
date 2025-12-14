import SalesMan from "../models/SalesMan.js";

// Create SalesMan
export const createSalesMan = async (req, res) => {
    try {
        const { name, user, avatar } = req.body;
        const newSalesMan = await SalesMan.create({ name, user, avatar });
        res.status(201).json(newSalesMan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all SalesMen
export const getSalesMen = async (req, res) => {
    try {
        const salesMen = await SalesMan.find()
            .populate("user", "name role")

        res.status(200).json(salesMen);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single SalesMan
export const getSalesManById = async (req, res) => {
    try {
        const salesMan = await SalesMan.findById(req.params.id)
            .populate("user", "name role")

        if (!salesMan)
            return res.status(404).json({ message: "SalesMan not found" });

        res.status(200).json(salesMan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Update SalesMan
export const updateSalesMan = async (req, res) => {
    try {
        const updatedSalesMan = await SalesMan.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedSalesMan) return res.status(404).json({ message: "SalesMan not found" });
        res.status(200).json(updatedSalesMan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete SalesMan
export const deleteSalesMan = async (req, res) => {
    try {
        const deleted = await SalesMan.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "SalesMan not found" });
        res.status(200).json({ message: "SalesMan deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

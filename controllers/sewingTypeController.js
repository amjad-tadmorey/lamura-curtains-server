// controllers/sewingTypeController.js
import SewingType from "../models/SewingType.js";

// ✅ Get all sewing types
export const getSewingTypes = async (req, res) => {
    try {
        const sewingTypes = await SewingType.find();
        res.status(200).json(sewingTypes);
    } catch (err) {
        console.error("❌ Error fetching sewing types:", err);
        res.status(500).json({ message: "Server error" });
    }
};

// ✅ Create a new sewing type (optional)
export const createSewingType = async (req, res) => {
    try {
        const { name, workshop_wage } = req.body;

        if (!name || !workshop_wage) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const newType = new SewingType({ name, workshop_wage });
        await newType.save();

        res.status(201).json(newType);
    } catch (err) {
        console.error("❌ Error creating sewing type:", err);
        res.status(500).json({ message: "Server error" });
    }
};

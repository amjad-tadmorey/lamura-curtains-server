import Window from "../models/Window.js";

// ✅ Get all windows
export const getWindows = async (req, res) => {
  try {
    const windows = await Window.find();
    res.json(windows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Create many windows (bulk insert)
export const createWindows = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ message: "Expected an array of windows" });
    }

    await Window.insertMany(req.body);
    res.status(201).json({ message: "Windows added successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

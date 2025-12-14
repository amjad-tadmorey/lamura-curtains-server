import ShowRoom from "../models/ShowRoom.js";

// Get all showrooms
export const getShowRooms = async (req, res) => {
  try {
    const showRooms = await ShowRoom.find();
    res.status(200).json(showRooms);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch showrooms", error });
  }
};

// Get single showroom by ID
export const getShowRoomById = async (req, res) => {
  try {
    const showRoom = await ShowRoom.findById(req.params.id);
    if (!showRoom) return res.status(404).json({ message: "ShowRoom not found" });
    res.status(200).json(showRoom);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch showroom", error });
  }
};

// Create showroom
export const createShowRoom = async (req, res) => {
  try {
    const { name } = req.body;
    const newShowRoom = new ShowRoom({ name });
    await newShowRoom.save();
    res.status(201).json(newShowRoom);
  } catch (error) {
    res.status(500).json({ message: "Failed to create showroom", error });
  }
};

// Update showroom
export const updateShowRoom = async (req, res) => {
  try {
    const { name } = req.body;
    const updatedShowRoom = await ShowRoom.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true }
    );
    if (!updatedShowRoom) return res.status(404).json({ message: "ShowRoom not found" });
    res.status(200).json(updatedShowRoom);
  } catch (error) {
    res.status(500).json({ message: "Failed to update showroom", error });
  }
};

// Delete showroom
export const deleteShowRoom = async (req, res) => {
  try {
    const deleted = await ShowRoom.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "ShowRoom not found" });
    res.status(200).json({ message: "ShowRoom deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete showroom", error });
  }
};

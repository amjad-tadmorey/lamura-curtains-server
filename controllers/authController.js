import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

// @desc Register
export const registerUser = async (req, res) => {
    try {
        const { name, password, role } = req.body;

        const userExists = await User.findOne({ name });
        if (userExists) return res.status(400).json({ message: "User already exists" });

        const user = await User.create({ name, password, role });
        const token = generateToken(user);

        res.status(201).json({
            _id: user._id,
            name: user.name,
            role: user.role,
            token,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// @desc Get current user
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const updateMe = async (req, res) => {
    try {
        const updates = req.body;

        // If password update is allowed, handle separately with hashing
        if (updates.password) {
            const bcrypt = await import("bcryptjs");
            updates.password = await bcrypt.hash(updates.password, 10);
        }

        const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc Login
export const loginUser = async (req, res) => {
    try {
        const { name, password } = req.body;
        const user = await User.findOne({ name });

        if (user && (await user.matchPassword(password))) {
            const token = generateToken(user);
            res.json({
                _id: user._id,
                name: user.name,
                avatar: user.avatar,
                role: user.role,
                token,
            });
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc Get all users (Admin only)
export const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc Update user (Admin only)
export const updateUser = async (req, res) => {
    try {
        const { name, password, role } = req.body;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (name) user.name = name;
        if (password) user.password = password; // make sure your User model hashes it
        if (role) user.role = role;

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            role: updatedUser.role,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// @desc Delete user (Admin only)
export const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

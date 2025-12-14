import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import SalesMan from "./SalesMan.js";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        password: { type: String, required: true },
        avatar: String,
        role: {
            type: String,
            enum: ["admin", "sales", "store_keeper", "delivery_supervisor"],
            default: "sales",
        },
    },
    { timestamps: true }
);

// Hash password before save
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Create SalesMan document after saving a User with role "sales"
userSchema.post("save", async function (doc, next) {
    try {
        if (doc.role === "sales") {
            const exists = await SalesMan.findOne({ user: doc._id });
            if (!exists) {
                await SalesMan.create({ user: doc._id, name: doc.name });
            }
        } else {
            // If role changed from sales to something else, delete existing SalesMan
            await SalesMan.deleteOne({ user: doc._id });
        }
        next();
    } catch (err) {
        next(err);
    }
});

// Update SalesMan when User is updated
userSchema.pre("findOneAndUpdate", async function (next) {
    try {
        const update = this.getUpdate();
        const doc = await this.model.findOne(this.getFilter());

        if (!doc) return next();

        // If name is updated and user is sales
        if (doc.role === "sales" && update.name) {
            await SalesMan.updateOne({ user: doc._id }, { name: update.name });
        }

        // If role changes
        if (update.role && update.role !== doc.role) {
            if (update.role === "sales") {
                // Role changed to sales: create SalesMan if not exists
                const exists = await SalesMan.findOne({ user: doc._id });
                if (!exists) {
                    await SalesMan.create({ user: doc._id, name: update.name || doc.name });
                }
            } else if (doc.role === "sales") {
                // Role changed from sales to something else: delete SalesMan
                await SalesMan.deleteOne({ user: doc._id });
            }
        }

        next();
    } catch (err) {
        next(err);
    }
});

// Delete SalesMan when User is deleted
userSchema.pre("findOneAndDelete", async function (next) {
    try {
        const doc = await this.model.findOne(this.getFilter());
        if (doc && doc.role === "sales") {
            await SalesMan.deleteOne({ user: doc._id });
        }
        next();
    } catch (err) {
        next(err);
    }
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;

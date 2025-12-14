import mongoose from "mongoose";

const salesManSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        avatar: { type: String, default: "" },
    },
    { timestamps: true }
);

const SalesMan = mongoose.model("SalesMan", salesManSchema);
export default SalesMan;

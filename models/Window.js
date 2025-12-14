import mongoose from "mongoose";

const windowSchema = new mongoose.Schema(
    {
        src: {
            type: String,
            required: true,
        },
        imageId: {
            type: Number,
            required: true,
            unique: true,
        },
    },
    { timestamps: true }
);

const Window = mongoose.model("Window", windowSchema);
export default Window;

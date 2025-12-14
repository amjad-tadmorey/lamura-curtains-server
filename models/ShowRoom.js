import mongoose from "mongoose";

const showRoomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
});

const ShowRoom = mongoose.model("ShowRoom", showRoomSchema);

export default ShowRoom;

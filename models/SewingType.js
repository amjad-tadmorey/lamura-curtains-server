import mongoose from "mongoose";

const sewingTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    workshop_wage: {
      type: Number,
      required: true,
    },
  },
);

const SewingType = mongoose.model("SewingType", sewingTypeSchema);
export default SewingType;

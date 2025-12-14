import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        phone_number: { type: String, required: true, trim: true },
        phone_number_2: { type: String, trim: true },
        area: { type: String, trim: true },
        address: { type: String, trim: true },
        orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],



    },
    { timestamps: true }
);

const Customer = mongoose.model("Customer", customerSchema);
export default Customer;

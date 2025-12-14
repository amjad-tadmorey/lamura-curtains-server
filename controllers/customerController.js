import Customer from "../models/Customer.js";
import Order from "../models/Order.js"; // make sure this is imported before populate


// GET all customers
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    res.status(200).json(customers);
  } catch (err) {
    console.error("❌ Error fetching customers:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getCustomerByPhone = async (req, res) => {
  try {
    const { phone_number } = req.query;
    if (!phone_number) return res.status(400).json({ error: "Missing phone number" });

    const customer = await Customer.findOne({ phone_number }).populate({
      path: 'orders',
    });

    if (!customer) return res.status(404).json({ error: "Customer not found" });

    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// CREATE customer
export const createCustomer = async (req, res) => {
  try {
    const { name, phone, address, email } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required" });
    }

    const newCustomer = new Customer({ name, phone, address, email });
    await newCustomer.save();

    res.status(201).json(newCustomer);
  } catch (err) {
    console.error("❌ Error creating customer:", err);
    res.status(500).json({ message: "Server error" });
  }
};

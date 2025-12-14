import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import Product from "./models/Product.js";

dotenv.config();


       
       
const createSampleProducts = async () => {
  try {
    const types = ["roll", "fabric", "accessory", "rail", "oima", "cleat"];
    const supplierId = "6910ee9c75314a7cbd7d80fc";

    const products = [];

    types.forEach((type) => {
      for (let i = 1; i <= 5; i++) {
        const priceBefore = Math.floor(Math.random() * 1000) + 100;
        const priceAfter = priceBefore - Math.floor(Math.random() * 100);

        products.push({
          name: `${type.toUpperCase()} Product ${i}`,
          type,
          status: "active",
          sapID: `${type}-${i}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          product_divisions: Array.from(
            { length: 3 },
            () => Math.floor(Math.random() * 100)
          ),
          damaged_product_divisions: Array.from(
            { length: 2 },
            () => Math.floor(Math.random() * 10)
          ),
          price_before_discount: priceBefore,
          price_after_discount: priceAfter,
          supplier: supplierId,
          supplying_type: Math.random() > 0.5 ? "by_order" : "ready",
        });
      }
    });

    await Product.insertMany(products);
    console.log("✅ 30 sample products created successfully!");
    
  } catch (error) {
    console.error("❌ Error creating products:", error);
  }
};


// MongoDB connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB connected");
        // createSampleProducts()
    } catch (err) {
        console.error("❌ MongoDB connection error:", err.message);
        process.exit(1);
    }
};

connectDB();

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

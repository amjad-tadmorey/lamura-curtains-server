import express from "express";
import cors from "cors";
import orderRoutes from './routes/orderRoutes.js'
import productRoutes from './routes/productRoutes.js'
import windowRoutes from './routes/windowRoutes.js'
import sewingTypeRoutes from "./routes/sewingTypeRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import showRoomRoutes from "./routes/showRoomRoutes.js";
import salesManRoutes from "./routes/salesManRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import purchaseOrderRoutes from './routes/purchaseOrderRoutes.js'



const app = express();

// Middleware
app.use(cors()); // allows all origins

app.use(express.json());

// Routes
app.get("/", (req, res) => {
    res.send("API is running...");
});


app.use("/api/auth", authRoutes);

app.use("/api/customers", customerRoutes);
app.use('/api/orders', orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/windows", windowRoutes);
app.use("/api/sewing-types", sewingTypeRoutes);
app.use("/api/showrooms", showRoomRoutes);
app.use("/api/salesmen", salesManRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/purchase-orders", purchaseOrderRoutes);



export default app;

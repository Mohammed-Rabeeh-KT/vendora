import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import { connectDB } from "./config/db.js"
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import { notFound , errorHandler } from "./middleware/errorMiddleware.js"

dotenv.config()
connectDB()

const app = express();

// Built-in & third-party middleware
app.use(cors())
app.use(express.json({ limit: "5mb" }))

// Test route to verify server heartbeat
app.get("/api/health" , (req,res) => {
    res.json({ success: true , message : "Vendora API is live!" })
})

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/checkout", checkoutRoutes);

// Error handling middleware 
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Vendora backend running on port ${PORT}`));
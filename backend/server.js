const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const orderRoutes = require("./routes/orderRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Test Route
app.get("/test", (req, res) => {
    res.status(200).json({
        message: "Server OK"
    });
});

// Home Route
app.get("/", (req, res) => {
    res.send("🚀 U-Shop Backend Running...");
});

// Server Start
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`🚀 Server Running On Port ${PORT}`);
        });
    } catch (error) {
        console.error(
            "❌ Server startup failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();
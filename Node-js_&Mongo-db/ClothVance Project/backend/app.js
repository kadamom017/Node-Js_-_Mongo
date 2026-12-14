const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const shopRoutes = require("./routes/shopRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const userSubscriptionRoutes = require("./routes/userSubscriptionRoutes");
const orderRoutes = require("./routes/orderRoutes");
const app = express();
app.use((req, res, next) => {
    console.log("Incoming Request:", req.method, req.originalUrl);
    next();
});

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/shops", shopRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/user-subscriptions", userSubscriptionRoutes);
app.use("/api/orders", orderRoutes);
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to ClothVance API!"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ClothVance Backend is healthy!"
    });
});

module.exports = app;

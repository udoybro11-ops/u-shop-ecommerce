const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Get admin dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalProducts,
            totalOrders,
            pendingOrders,
            deliveredOrders,
            recentOrders
        ] = await Promise.all([
            User.countDocuments(),
            Product.countDocuments(),
            Order.countDocuments(),
            Order.countDocuments({
                orderStatus: "Pending"
            }),
            Order.find({
                orderStatus: "Delivered"
            }).select("totalPrice"),
            Order.find()
                .populate("user", "name email")
                .sort({
                    createdAt: -1
                })
                .limit(5)
        ]);

        const totalRevenue = deliveredOrders.reduce(
            (total, order) => {
                return total + Number(order.totalPrice || 0);
            },
            0
        );

        res.status(200).json({
            stats: {
                totalUsers,
                totalProducts,
                totalOrders,
                pendingOrders,
                totalRevenue
            },
            recentOrders
        });

    } catch (error) {
        console.error(
            "Dashboard statistics error:",
            error
        );

        res.status(500).json({
            message: "Failed to load dashboard statistics",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};
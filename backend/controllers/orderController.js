const Order = require("../models/Order");

// Create new order
const createOrder = async (req, res) => {
    try {
        const {
            items,
            shippingInfo,
            paymentMethod,
            totalPrice
        } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                message: "Order items are required"
            });
        }

        if (!shippingInfo) {
            return res.status(400).json({
                message: "Shipping information is required"
            });
        }

        const order = await Order.create({
            user: req.user._id,
            items,
            shippingInfo,
            paymentMethod,
            totalPrice
        });

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        console.error("Create order error:", error);

        res.status(500).json({
            message: "Failed to place order",
            error: error.message
        });
    }
};


// Get logged-in user's orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).sort({
            createdAt: -1
        });

        res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        res.status(500).json({
            message: "Failed to load your orders",
            error: error.message
        });
    }
};


// Get all orders for admin
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .sort({
                createdAt: -1
            });

        res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get all orders error:", error);

        res.status(500).json({
            message: "Failed to load orders",
            error: error.message
        });
    }
};


// Get one order by ID
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("user", "name email");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const isOwner =
            order.user._id.toString() === req.user._id.toString();

        const isAdmin =
            req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You are not allowed to view this order"
            });
        }

        res.status(200).json(order);

    } catch (error) {
        console.error("Get order error:", error);

        res.status(500).json({
            message: "Failed to load order",
            error: error.message
        });
    }
};


// Update order status
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        order.orderStatus = orderStatus;

        await order.save();

        res.status(200).json({
            message: "Order status updated successfully",
            order
        });

    } catch (error) {
        console.error("Update order status error:", error);

        res.status(500).json({
            message: "Failed to update order status",
            error: error.message
        });
    }
};


// Delete order
const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        await order.deleteOne();

        res.status(200).json({
            message: "Order deleted successfully"
        });

    } catch (error) {
        console.error("Delete order error:", error);

        res.status(500).json({
            message: "Failed to delete order",
            error: error.message
        });
    }
};


module.exports = {
    createOrder,
    getMyOrders,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};
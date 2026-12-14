const Order = require("../models/Order");
const Shop = require("../models/Shop");

// Create a new order (Customer)
const createOrder = async (req, res) => {
    try {
        const {
            shopId,
            items,
            pickupAddress,
            pickupDate
        } = req.body;

        if (!shopId || !items || !items.length || !pickupAddress || !pickupDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required order details."
            });
        }

        const shop = await Shop.findOne({
            _id: shopId,
            isActive: true,
            approvalStatus: "approved"
        });

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: "Shop not found or unavailable."
            });
        }

        let totalAmount = 0;

        for (const item of items) {
            const service = shop.pricing.find(
                (pricing) =>
                    pricing.serviceName.toLowerCase() ===
                        item.serviceName?.trim().toLowerCase() &&
                    pricing.pricingType === item.pricingType
            );

            if (!service) {
                return res.status(400).json({
                    success: false,
                    message: `Service "${item.serviceName}" is not available at this shop.`
                });
            }

            if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Item quantity must be greater than zero."
                });
            }

            item.price = service.price;
            totalAmount += service.price * item.quantity;
        }

        const order = await Order.create({
            user: req.user._id,
            shop: shop._id,
            items,
            totalAmount,
            pickupAddress,
            pickupDate
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully.",
            order
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create order.",
            error: error.message
        });
    }
};

// Get logged-in customer's orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        })
            .populate("shop", "shopName address")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders.",
            error: error.message
        });
    }
};

// Get orders received by provider's shop
const getProviderOrders = async (req, res) => {
    try {
        const Shop = require("../models/Shop");

        const shop = await Shop.findOne({
            owner: req.user._id
        });

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: "No shop found for this provider."
            });
        }

        const orders = await Order.find({
            shop: shop._id
        })
            .populate("user", "name email phone")
            .populate("shop", "shopName address")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider orders.",
            error: error.message
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getProviderOrders
};
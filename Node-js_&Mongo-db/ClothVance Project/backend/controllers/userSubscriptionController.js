
const UserSubscription = require("../models/UserSubscription");
const SubscriptionPlan = require("../models/SubscriptionPlan");

// Subscribe to a plan (Logged-in customer)
const subscribeToPlan = async (req, res) => {
    try {
        const { planId } = req.body;

        if (!planId) {
            return res.status(400).json({
                success: false,
                message: "Subscription plan ID is required."
            });
        }

        const plan = await SubscriptionPlan.findOne({
            _id: planId,
            isActive: true
        });

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Subscription plan not found or inactive."
            });
        }

        const existingSubscription = await UserSubscription.findOne({
            user: req.user._id,
            status: "active",
            endDate: { $gt: new Date() }
        });

        if (existingSubscription) {
            return res.status(400).json({
                success: false,
                message: "You already have an active subscription."
            });
        }

        const subscription = await UserSubscription.create({
            user: req.user._id,
            plan: plan._id,
            amount: plan.price,
            status: "pending",
            paymentStatus: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Subscription request created. Complete payment to activate it.",
            subscription
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create subscription.",
            error: error.message
        });
    }
};

// Get logged-in customer's subscriptions
const getMySubscriptions = async (req, res) => {
    try {
        const subscriptions = await UserSubscription.find({
            user: req.user._id
        })
            .populate("plan")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: subscriptions.length,
            subscriptions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch subscriptions.",
            error: error.message
        });
    }
};

module.exports = {
    subscribeToPlan,
    getMySubscriptions
};

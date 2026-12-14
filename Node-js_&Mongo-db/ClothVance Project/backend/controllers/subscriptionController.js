const SubscriptionPlan = require("../models/SubscriptionPlan");

const createSubscriptionPlan = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            duration,
            durationType,
            features
        } = req.body;

        if (!name || price === undefined || !duration) {
            return res.status(400).json({
                success: false,
                message: "Name, price and duration are required."
            });
        }

        const plan = await SubscriptionPlan.create({
            name,
            description,
            price,
            duration,
            durationType,
            features
        });

        return res.status(201).json({
            success: true,
            message: "Subscription plan created successfully.",
            plan
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create subscription plan.",
            error: error.message
        });
    }
};

const getActiveSubscriptionPlans = async (req, res) => {
    try {
        const plans = await SubscriptionPlan.find({
            isActive: true
        }).sort({ price: 1 });

        return res.status(200).json({
            success: true,
            count: plans.length,
            plans
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch subscription plans.",
            error: error.message
        });
    }
};

module.exports = {
    createSubscriptionPlan,
    getActiveSubscriptionPlans
};

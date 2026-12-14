const mongoose = require("mongoose");

const subscriptionPlanSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        duration: {
            type: Number,
            required: true,
            min: 1
        },

        durationType: {
            type: String,
            enum: ["days", "months"],
            default: "months"
        },

        features: [{
            type: String,
            trim: true
        }],

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const SubscriptionPlan = mongoose.model(
    "SubscriptionPlan",
    subscriptionPlanSchema
);

module.exports = SubscriptionPlan;

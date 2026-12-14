const mongoose = require("mongoose");

const shopSchema = new mongoose.Schema(
    {
        shopName: {
            type: String,
            required: true,
            trim: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            trim: true,
            lowercase: true
        },

        address: {
            street: {
                type: String,
                required: true
            },
            city: {
                type: String,
                required: true
            },
            state: {
                type: String,
                required: true
            },
            pincode: {
                type: String,
                required: true
            }
        },

        services: [{
            type: String,
            trim: true
        }],

        pricing: [{
            serviceName: {
                type: String,
                required: true
            },
            pricingType: {
                type: String,
                enum: ["per_kg", "per_piece"],
                required: true
            },
            price: {
                type: Number,
                required: true,
                min: 0
            }
        }],

        isActive: {
            type: Boolean,
            default: true
        },

        approvalStatus: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

const Shop = mongoose.model("Shop", shopSchema);

module.exports = Shop;

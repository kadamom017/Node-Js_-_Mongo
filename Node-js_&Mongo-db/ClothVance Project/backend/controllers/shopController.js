const Shop = require("../models/Shop");

const createShop = async (req, res) => {
    try {
        const {
            shopName,
            description,
            phone,
            email,
            address,
            services,
            pricing
        } = req.body;

        if (!shopName || !phone || !address) {
            return res.status(400).json({
                success: false,
                message: "Shop name, phone and address are required."
            });
        }

        const shop = await Shop.create({
            shopName,
            owner: req.user._id,
            description,
            phone,
            email,
            address,
            services,
            pricing
        });

        return res.status(201).json({
            success: true,
            message: "Shop created successfully. Awaiting admin approval.",
            shop
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create shop.",
            error: error.message
        });
    }
};

const getApprovedShops = async (req, res) => {
    try {
        const shops = await Shop.find({
            approvalStatus: "approved",
            isActive: true
        })
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: shops.length,
            shops
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch shops.",
            error: error.message
        });
    }
};

const getAllShops = async (req, res) => {
    try {
        const shops = await Shop.find()
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: shops.length,
            shops
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch all shops.",
            error: error.message
        });
    }
};


const approveShop = async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: "Shop not found."
            });
        }

        shop.approvalStatus = "approved";
        await shop.save();

        return res.status(200).json({
            success: true,
            message: "Shop approved successfully.",
            shop
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to approve shop.",
            error: error.message
        });
    }
};


const rejectShop = async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: "Shop not found."
            });
        }

        shop.approvalStatus = "rejected";
        await shop.save();

        return res.status(200).json({
            success: true,
            message: "Shop rejected successfully.",
            shop
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to reject shop.",
            error: error.message
        });
    }
};

module.exports = {
    createShop,
    getApprovedShops,
    getAllShops,
    approveShop,
    rejectShop
};

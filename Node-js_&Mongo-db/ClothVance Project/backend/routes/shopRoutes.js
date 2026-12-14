
const express = require("express");
const router = express.Router();

const {
    createShop,
    getApprovedShops,
    getAllShops,
    approveShop,
    rejectShop
} = require("../controllers/shopController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Create shop (Provider only)
router.post(
    "/",
    protect,
    authorizeRoles("provider"),
    createShop
);

// Get all approved shops (Public)
router.get("/", getApprovedShops);

// Admin: Get all shops
router.get(
    "/admin/all",
    protect,
    authorizeRoles("admin"),
    getAllShops
);

// Admin: Approve shop
router.patch(
    "/:id/approve",
    protect,
    authorizeRoles("admin"),
    approveShop
);

// Admin: Reject shop
router.patch(
    "/:id/reject",
    protect,
    authorizeRoles("admin"),
    rejectShop
);

module.exports = router;

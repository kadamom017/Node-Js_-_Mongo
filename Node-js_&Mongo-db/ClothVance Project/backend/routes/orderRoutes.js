const express = require("express");
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getProviderOrders
} = require("../controllers/orderController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.post(
    "/",
    protect,
    authorizeRoles("user"),
    createOrder
);

router.get(
    "/my",
    protect,
    authorizeRoles("user"),
    getMyOrders
);

router.get(
    "/provider",
    protect,
    authorizeRoles("provider"),
    getProviderOrders
);
module.exports = router;

const express = require("express");
const router = express.Router();

const {
    subscribeToPlan,
    getMySubscriptions
} = require("../controllers/userSubscriptionController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.post(
    "/",
    protect,
    authorizeRoles("user"),
    subscribeToPlan
);

router.get("/my", protect, getMySubscriptions);

module.exports = router;

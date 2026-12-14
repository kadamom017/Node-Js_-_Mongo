const express = require("express");
const router = express.Router();

const {
    createSubscriptionPlan,
    getActiveSubscriptionPlans
} = require("../controllers/subscriptionController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    createSubscriptionPlan
);

router.get("/", getActiveSubscriptionPlans);

module.exports = router;

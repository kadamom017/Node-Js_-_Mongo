require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const User = require("./models/User");

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const user = await User.findOne({
            email: "billabhai@gmail.com"
        }).select("+password");

        if (!user) {
            throw new Error("Provider account not found.");
        }

        user.password = "ChangeThis123!";
        user.role = "provider";

        await user.save();

        console.log("Provider password reset successfully!");
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();

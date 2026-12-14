
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const Faculty = require("./models/Faculty");
const Attendance = require("./models/Attendance");
const auth = require("./middleware/auth");
const app = express();

app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("Attendance API is Running");
});

// Registration API
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingFaculty = await Faculty.findOne({ email });

        if (existingFaculty) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const faculty = new Faculty({
            name,
            email,
            password: hashedPassword
        });

        await faculty.save();

        res.status(201).json({
            message: "Faculty registered successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// Login API
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const faculty = await Faculty.findOne({
            email: email.trim().toLowerCase()
        });

        if (!faculty) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            faculty.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: faculty._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token: token
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});

// Get today's date in Indian Standard Time
function getTodayDate() {
    return new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });
}

// Mark Attendance API
app.post("/api/attendance/mark", auth, async (req, res) => {
    try {
        const today = getTodayDate();

        const existingAttendance = await Attendance.findOne({
            facultyId: req.facultyId,
            date: today
        });

        if (existingAttendance) {
            return res.status(400).json({
                message: "Attendance already marked today"
            });
        }

        const attendance = new Attendance({
            facultyId: req.facultyId,
            date: today,
            status: "Present",
            checkIn: new Date()
        });

        await attendance.save();

        res.status(201).json({
            message: "Attendance marked successfully",
            attendance
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Attendance already marked today"
            });
        }

        console.log(error);

        res.status(500).json({
            message: "Failed to mark attendance"
        });
    }
});

// Get Today's Attendance API
app.get("/api/attendance/today", auth, async (req, res) => {
    try {
        const today = getTodayDate();

        const attendance = await Attendance.findOne({
            facultyId: req.facultyId,
            date: today
        });

        if (!attendance) {
            return res.status(404).json({
                message: "Attendance not marked today"
            });
        }

        res.status(200).json({
            message: "Today's attendance",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to get attendance"
        });
    }
});

// Date-Based Attendance API
app.get("/api/attendance/date", auth, async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Date is required"
            });
        }

        const attendance = await Attendance.findOne({
            facultyId: req.facultyId,
            date: date
        });

        if (!attendance) {
            return res.status(404).json({
                message: "Attendance not found"
            });
        }

        res.status(200).json({
            message: "Attendance found",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to get attendance"
        });
    }
});
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected");

        app.listen(process.env.PORT, () => {
            console.log(
                `Server running on port ${process.env.PORT}`
            );
        });
    })
    .catch(err => console.log(err));

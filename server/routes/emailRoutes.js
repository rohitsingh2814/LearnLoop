const express = require("express");
const router = express.Router();

const sendEmail = require("../utils/sendEmail");

router.post("/test-email", async (req, res) => {

    try {
        const { email } = req.body;

        await sendEmail(
            email,
            "Welcome to LearnLoop!",
            `
                <h2>Welcome to LearnLoop!</h2>
                <p>Your email system is working successfully.</p>
                <p>Start learning and preparing for placements!</p>
            `
        );

        res.status(200).json({
            success: true,
            message: "Email sent successfully!"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Failed to send email"
        });
    }
});

module.exports = router;
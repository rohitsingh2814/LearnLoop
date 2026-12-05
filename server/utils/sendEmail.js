import transporter from "../config/mail.js";

const sendEmail = async ({ to, subject, text, html }) => {
    if (!transporter) {
        throw new Error("Email is not configured. Set EMAIL_USER and EMAIL_PASS in server/.env.");
    }

    try {
        const info = await transporter.sendMail({
            from: `"LearnLoop" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html
        });

        console.log("Email sent:", info.messageId);
        return info;

    } catch (error) {
        console.error("Email sending failed:", error);
        throw error;
    }
};

export default sendEmail;

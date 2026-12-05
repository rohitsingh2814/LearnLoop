import nodemailer from "nodemailer";

// Email is optional in local development; when credentials are omitted, sending fails gracefully.
const hasMailCredentials = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const transporter = hasMailCredentials
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    })
    : null;

export default transporter;

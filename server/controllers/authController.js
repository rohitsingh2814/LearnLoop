import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const AUTH_COOKIE_NAME = "learnloop_token";

function getAuthCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    };
}

function formatUserProfile(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        username: user.username,
        headline: user.headline,
        location: user.location,
        bio: user.bio,
        goal: user.goal,
        skills: user.skills,
        role: user.role,
        isVerified: user.isVerified,
        createdAt: user.createdAt
    };
}

export const googleAuth = async (req, res) => {
    try {
        const { credential } = req.body ?? {};

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is missing"
            });
        }

        if (!process.env.GOOGLE_CLIENT_ID || !process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Authentication configuration is missing"
            });
        }

        const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const {
            sub: googleId,
            name,
            email,
            picture,
            email_verified: emailVerified
        } = ticket.getPayload();

        if (!googleId || !email || !emailVerified) {
            return res.status(401).json({
                success: false,
                message: "Google account is not verified"
            });
        }

        let user = await User.findOne({ googleId });

        if (!user) {
            const existingUser = await User.findOne({ email });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists. Please use your existing login method."
                });
            }

            user = await User.create({
                googleId,
                name,
                email,
                profilePicture: picture || "",
                role: "student",
                isVerified: true
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been disabled"
            });
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie(AUTH_COOKIE_NAME, token, {
            ...getAuthCookieOptions(),
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Google authentication successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePicture: user.profilePicture
            }
        });
    } catch (error) {
        console.error("Google Auth Error:", error);

        return res.status(401).json({
            success: false,
            message: "Google authentication failed"
        });
    }
};

export const logout = (req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions());

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

export const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-__v");

        if (!user || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: "User not found or account disabled"
            });
        }

        return res.status(200).json({
            success: true,
            user: formatUserProfile(user)
        });
    } catch (error) {
        console.error("Fetch Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};

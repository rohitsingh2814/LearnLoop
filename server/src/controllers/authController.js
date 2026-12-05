import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { broadcastEvent } from "../services/realtimeService.js";
import sendEmail from "../utils/sendEmail.js";
import { buildWelcomeEmail } from "../utils/emailTemplates.js";

export const AUTH_COOKIE_NAME = "learnloop_token";

function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  };
}

export function formatUserProfile(user) {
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
    xp: user.xp ?? 10,
    streak: user.streak ?? 0,
    studyMinutes: user.studyMinutes ?? 0,
    achievement: user.achievement || "New Learner",
    completedLessons: user.completedLessons || [],
    skillProgress:
      user.skillProgress instanceof Map
        ? Object.fromEntries(user.skillProgress)
        : user.skillProgress || {},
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

    // Track whether this is a new registration
    let isNewUser = false;

    if (!user) {
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message:
            "An account with this email already exists. Please use your existing login method."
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

      isNewUser = true;
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled"
      });
    }

    // Send a welcome email only on first-time sign-up (don't fail login if email fails)
    if (isNewUser) {
      try {
        const welcomeEmail = buildWelcomeEmail({ name: user.name });
        await sendEmail({ to: user.email, ...welcomeEmail });
        console.log(`Welcome email sent to ${user.email}`);
      } catch (emailError) {
        console.error("Welcome email failed:", emailError.message);
      }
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
      user: formatUserProfile(user)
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

export const updateProfile = async (req, res) => {
  try {
    const {
      username = "",
      headline = "",
      location = "",
      bio = "",
      goal = "Get my first developer job",
      skills = []
    } = req.body ?? {};

    const cleanUsername = String(username).trim();

    if (!cleanUsername || cleanUsername.length < 3 || cleanUsername.length > 30) {
      return res.status(400).json({
        success: false,
        message: "Username must contain 3 to 30 characters."
      });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message: "Username can only contain letters, numbers and underscores."
      });
    }

    if (String(headline).length > 100) {
      return res.status(400).json({
        success: false,
        message: "Headline cannot exceed 100 characters."
      });
    }

    if (String(bio).length > 500) {
      return res.status(400).json({
        success: false,
        message: "About you cannot exceed 500 characters."
      });
    }

    const user = await User.findById(req.userId);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found or account disabled"
      });
    }

    user.username = cleanUsername;
    user.headline = String(headline).trim();
    user.location = String(location).trim();
    user.bio = String(bio).trim();
    user.goal = String(goal).trim() || "Get my first developer job";
    user.skills = Array.isArray(skills) ? skills.map(String) : [];

    await user.save();

    broadcastEvent("profile_updated", { userId: user._id.toString() });
    broadcastEvent("leaderboard_updated", { userId: user._id.toString() });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: formatUserProfile(user)
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile"
    });
  }
};

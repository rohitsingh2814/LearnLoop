import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { broadcastEvent } from "../services/realtimeService.js";
import sendEmail from "../utils/sendEmail.js";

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

    // Send welcome email only to newly registered users
    if (isNewUser) {
      try {
        await sendEmail({
          to: user.email,
          subject: "Your LearnLoop account is ready",
          text: `Hello ${user.name},

Your LearnLoop account has been created successfully.

You can now sign in to continue learning, practise coding, prepare for placements, and track your progress.

Regards,
LearnLoop Support`,

          html: `
            <div style="
    margin: 0;
    padding: 35px 15px;
    background-color: #080808;
    font-family: Arial, Helvetica, sans-serif;
    color: #ffffff;
  ">
    <div style="
      max-width: 560px;
      margin: auto;
      background-color: #111111;
      border: 1px solid #252525;
      border-radius: 14px;
      overflow: hidden;
    ">

      <!-- Header -->
      <div style="
        padding: 28px 32px;
        border-bottom: 1px solid #252525;
      ">
        <h2 style="
          margin: 0;
          color: #5CFFC8;
          font-size: 23px;
          letter-spacing: -0.5px;
        ">
          LearnLoop<span style="color: #ffffff;">.</span>
        </h2>
      </div>

      <!-- Content -->
      <div style="padding: 35px 32px;">

        <div style="
          display: inline-block;
          padding: 7px 12px;
          background-color: #15352c;
          color: #5CFFC8;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
        ">
          ACCOUNT CREATED SUCCESSFULLY
        </div>

        <h1 style="
          margin: 24px 0 14px;
          color: #ffffff;
          font-size: 28px;
          line-height: 1.3;
          letter-spacing: -0.7px;
        ">
          Welcome to LearnLoop!
        </h1>

        <p style="color: #d1d5db; font-size: 15px;">
          Hello ${user.name},
        </p>

        <p style="
          color: #a1a1aa;
          font-size: 14px;
          line-height: 1.8;
        ">
          Your account has been created successfully.
          You're all set to learn, practise coding, prepare
          for placements, and track your progress.
        </p>

        <!-- Features -->
        <div style="
          margin: 25px 0;
          padding: 20px;
          background-color: #191919;
          border: 1px solid #292929;
          border-radius: 10px;
        ">
          <h3 style="
            margin: 0 0 16px;
            color: #ffffff;
            font-size: 15px;
          ">
            Your learning journey starts here
          </h3>

          <p style="margin: 10px 0; color: #c4c4c4; font-size: 14px;">
            <span style="color: #5CFFC8;">✓</span> &nbsp; Skill assessments
          </p>
          <p style="margin: 10px 0; color: #c4c4c4; font-size: 14px;">
            <span style="color: #5CFFC8;">✓</span> &nbsp; Coding practice
          </p>
          <p style="margin: 10px 0; color: #c4c4c4; font-size: 14px;">
            <span style="color: #5CFFC8;">✓</span> &nbsp; Placement preparation
          </p>
          <p style="margin: 10px 0 0; color: #c4c4c4; font-size: 14px;">
            <span style="color: #5CFFC8;">✓</span> &nbsp; Progress tracking
          </p>
        </div>

        <p style="
          color: #a1a1aa;
          font-size: 14px;
          line-height: 1.7;
        ">
          Your next step starts now. Sign in to LearnLoop and
          make every learning session count.
        </p>

        <p style="
          margin-top: 30px;
          color: #d1d5db;
          font-size: 14px;
          line-height: 1.7;
        ">
          Regards,<br>
          <strong style="color: #5CFFC8;">LearnLoop Support</strong>
        </p>

      </div>

      <!-- Footer -->
      <div style="
        padding: 20px 32px;
        background-color: #0d0d0d;
        border-top: 1px solid #252525;
        text-align: center;
      ">
        <p style="
          margin: 0;
          color: #71717a;
          font-size: 11px;
          line-height: 1.7;
        ">
          You received this email because a LearnLoop
          account was created using this email address.
        </p>
        <p style="
          margin: 10px 0 0;
          color: #52525b;
          font-size: 11px;
        ">
          © 2026 LearnLoop. All rights reserved.
        </p>
      </div>

    </div>
  </div>
          `
        });

        console.log(`Welcome email sent to ${user.email}`);

      } catch (emailError) {
        console.error(
          "Welcome email failed:",
          emailError.message
        );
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

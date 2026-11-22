
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      unique: true,
      sparse: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    profilePicture: {
      type: String,
      default: ""
    },

    // User role
    role: {
      type: String,
      enum: ["student", "admin", "institution"],
      default: "student"
    },

    isVerified: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    },

    // Additional profile information
    username: {
      type: String,
      trim: true,
      default: ""
    },

    headline: {
      type: String,
      trim: true,
      default: ""
    },

    location: {
      type: String,
      trim: true,
      default: ""
    },

    bio: {
      type: String,
      trim: true,
      default: ""
    },

    goal: {
      type: String,
      default: "Get my first developer job"
    },

    skills: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;

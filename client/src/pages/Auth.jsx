
import { IoMdInfinite } from "react-icons/io";
import { motion } from "motion/react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import "./Auth.css";

const Auth = () => {

  const handleGoogleSuccess = async (response) => {
    try {
      const result = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/google`,
        { credential: response.credential },
        { withCredentials: true }
      );
      console.log("Login successful:", result.data);
      window.location.href = "/";
    } catch (error) {
      console.error("Google auth failed:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Authentication failed. Please try again.");
    }
  };

  const handleGoogleError = () => {
    console.error("Google login failed");
  };

  return (
    <div className="auth-page">
      <motion.div
        initial={{ opacity: 0, y: -32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="auth-card"
      >
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <IoMdInfinite size={22} />
          </div>
          <span className="auth-logo-name">LearnLoop</span>
        </div>

        {/* Heading */}
        <h1 className="auth-heading">
          Your AI-powered<br />career companion.
        </h1>

        {/* Description */}
        <p className="auth-description">
          Sign in to access AI-powered mock interviews, pattern-wise DSA,
          personalised learning paths, and performance insights.
        </p>

        {/* Google Auth */}
        <div className="auth-google">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            theme="filled_black"
            shape="pill"
            text="continue_with"
            size="large"
            width="300"
          />
        </div>

        {/* Footer */}
        <p className="auth-footer">
          By continuing, you agree to our{" "}
          <span className="auth-link">Terms of Service</span>
          {" "}and{" "}
          <span className="auth-link">Privacy Policy</span>.
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;

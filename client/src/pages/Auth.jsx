import { IoMdInfinite } from "react-icons/io";
import { motion } from "motion/react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";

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
    <div className="min-h-screen w-full bg-[#080808] flex items-center justify-center py-12 px-5 font-sans">
      <motion.div
        initial={{ opacity: 0, y: -32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-[400px] bg-[#0e0e0e] border border-[#222222] rounded-[16px] py-10 px-9"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-[10px] mb-9">
          <div className="w-9 h-9 bg-white text-[#080808] rounded-[8px] flex items-center justify-center">
            <IoMdInfinite size={22} />
          </div>
          <span className="text-white text-[17px] font-bold tracking-[-0.04em]">
            LearnLoop
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-white text-[24px] font-medium tracking-[-0.045em] leading-[1.2] text-center mb-[14px]">
          Your AI-powered<br />career companion.
        </h1>

        {/* Description */}
        <p className="text-[#666666] text-[13px] leading-[1.75] text-center mb-8">
          Sign in to access AI-powered mock interviews, pattern-wise DSA,
          personalised learning paths, and performance insights.
        </p>

        {/* Google Auth */}
        <div className="flex justify-center mb-7">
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
        <p className="text-[#444444] text-[11px] text-center leading-[1.65] m-0">
          By continuing, you agree to our{" "}
          <span className="text-[#888888] cursor-pointer transition-colors duration-200 ease-in-out hover:text-[#cccccc]">
            Terms of Service
          </span>
          {" "}and{" "}
          <span className="text-[#888888] cursor-pointer transition-colors duration-200 ease-in-out hover:text-[#cccccc]">
            Privacy Policy
          </span>.
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;

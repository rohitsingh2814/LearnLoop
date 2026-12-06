import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { IoMdInfinite } from "react-icons/io";
import { motion } from "motion/react";
import { GoogleLogin } from "@react-oauth/google";
import { loginWithGoogle } from "../store/authSlice";
import Footer from "../components/Footer";

const Auth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userData, authLoading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (userData) {
      navigate("/dashboard", { replace: true });
    }
  }, [userData, navigate]);

  const handleGoogleSuccess = (response) => {
    if (response?.credential) {
      dispatch(loginWithGoogle(response.credential));
    }
  };

  const handleGoogleError = () => {
    console.error("Google login failed");
  };

  return (
    <div className="min-h-screen w-full bg-amber-100/40 flex flex-col items-center justify-between py-12 px-5 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="w-full max-w-100 bg-white border border-zinc-200 rounded-2xl py-10 px-9 shadow-sm"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-9">
          <div className="w-9 h-9 bg-zinc-950 text-white rounded-lg flex items-center justify-center">
            <IoMdInfinite size={22} />
          </div>
          <span className="text-zinc-950 text-[17px] font-bold tracking-[-0.04em]">
            LearnLoop
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-zinc-950 text-[24px] font-semibold tracking-[-0.04em] leading-[1.2] text-center mb-3.5">
          Your AI-powered
          <br />
          career companion.
        </h1>

        {/* Description */}
        <p className="text-zinc-500 text-[13px] leading-[1.75] text-center mb-7">
          Sign in to access AI-powered mock interviews, pattern-wise DSA,
          personalised learning paths, and performance insights.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-[12.5px] text-red-700"
          >
            {error}
          </div>
        )}

        {/* Google Auth */}
        <div className="flex flex-col items-center justify-center gap-2.5 mb-7">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            theme="outline"
            shape="pill"
            text="continue_with"
            size="large"
            width="300"
          />
          {authLoading && (
            <span className="text-[12px] text-zinc-500">Signing you in...</span>
          )}
        </div>

        {/* Footer */}
        <p className="text-zinc-400 text-[11px] text-center leading-[1.65] m-0">
          By continuing, you agree to our{" "}
          <span className="text-zinc-600 cursor-pointer transition-colors hover:text-zinc-950">
            Terms of Service
          </span>{" "}
          and{" "}
          <span className="text-zinc-600 cursor-pointer transition-colors hover:text-zinc-950">
            Privacy Policy
          </span>
          .
        </p>
      </motion.div>
      <Footer />
    </div>
  );
};

export default Auth;

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import { IoMdInfinite } from "react-icons/io";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { closeAuthModal, loginWithGoogle } from "../store/authSlice";

export default function AuthModal() {
  const dispatch = useDispatch();
  const { authModalOpen, authLoading, error, userData } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (!authModalOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        dispatch(closeAuthModal());
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [authModalOpen, dispatch]);

  const handleGoogleSuccess = (response) => {
    if (response?.credential) {
      dispatch(loginWithGoogle(response.credential));
    }
  };

  const handleGoogleError = () => {
    console.error("Google login failed");
  };

  return (
    <AnimatePresence>
      {authModalOpen && !userData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => dispatch(closeAuthModal())}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-zinc-950/35 px-4 backdrop-blur-[4px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[410px] rounded-2xl border border-zinc-200 bg-white p-9 shadow-[0_24px_60px_rgba(15,23,42,0.14)]"
          >
            <button
              type="button"
              onClick={() => dispatch(closeAuthModal())}
              aria-label="Close sign in dialog"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
            >
              <X size={16} />
            </button>

            <div className="mb-7 flex items-center justify-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-950 text-white">
                <IoMdInfinite size={22} />
              </div>
              <span className="text-[17px] font-bold tracking-[-0.04em] text-zinc-950">
                LearnLoop
              </span>
            </div>

            <h2
              id="auth-modal-title"
              className="mb-3 text-center text-[24px] font-semibold leading-[1.2] tracking-[-0.04em] text-zinc-950"
            >
              Sign in to continue
            </h2>

            <p className="mb-7 text-center text-[13px] leading-[1.7] text-zinc-500">
              Authenticate your account to access learning paths, skill assessments,
              analytics, resume builder, and the coding compiler.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-[12.5px] text-red-700"
              >
                {error}
              </div>
            )}

            <div className="mb-6 flex flex-col items-center justify-center gap-3">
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
                <span className="text-[12px] text-zinc-500">
                  Signing you in...
                </span>
              )}
            </div>

            <p className="m-0 text-center text-[11px] leading-[1.65] text-zinc-400">
              By continuing, you agree to our{" "}
              <span className="cursor-pointer text-zinc-600 transition-colors hover:text-zinc-950">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="cursor-pointer text-zinc-600 transition-colors hover:text-zinc-950">
                Privacy Policy
              </span>
              .
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

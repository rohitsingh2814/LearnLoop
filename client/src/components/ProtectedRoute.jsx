import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { motion } from "motion/react";
import { openAuthModal } from "../store/authSlice";
import Navbar from "./Navbar";

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { userData, loading, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    if (initialized && !loading && userData == null) {
      dispatch(openAuthModal());
    }
  }, [initialized, loading, userData, dispatch]);

  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-amber-100/40 text-zinc-950 font-sans">
        <Navbar />
        <div className="grid min-h-[calc(100vh-76px)] place-items-center px-4 text-sm text-zinc-500">
          Checking your session...
        </div>
      </div>
    );
  }

  if (userData == null) {
    return (
      <div className="min-h-screen bg-amber-100/40 text-zinc-950 font-sans">
        <Navbar />
        <main className="mx-auto flex min-h-[calc(100vh-76px)] max-w-[460px] items-center justify-center px-5 py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-xs"
          >
            <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-900">
              <Lock size={20} />
            </div>
            <h1 className="mb-2 text-[22px] font-semibold tracking-[-0.03em] text-zinc-950">
              Sign in required
            </h1>
            <p className="mb-6 text-[13.5px] leading-[1.65] text-zinc-500">
              Please authenticate your account to access LearnLoop services.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => dispatch(openAuthModal())}
                className="inline-flex min-h-[42px] items-center justify-center rounded-[9px] bg-zinc-950 px-5 text-[13px] font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Sign in with Google
              </button>
              <Link
                to="/"
                className="inline-flex min-h-[42px] items-center justify-center rounded-[9px] border border-zinc-200 bg-white px-5 text-[13px] font-semibold text-zinc-700 no-underline transition-colors hover:bg-zinc-50 hover:text-zinc-950"
              >
                Back to Home
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return children;
}

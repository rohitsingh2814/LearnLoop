import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function ModulePage({
  title,
  eyebrow = "LEARNLOOP MODULE",
  description,
  children,
}) {
  return (
    <div className="min-h-screen bg-amber-100/40 text-zinc-950 font-sans">
      <Navbar />
      <main className="w-[min(100%-64px,1200px)] max-[768px]:w-[calc(100%-40px)] mx-auto pt-10 pb-20">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mb-6 text-zinc-500 text-[13px] font-medium no-underline transition-colors hover:text-zinc-950"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="min-h-[220px] max-[768px]:min-h-[190px] flex flex-col justify-end p-9 max-[768px]:p-6 border border-zinc-200 rounded-[14px] bg-white shadow-2xs"
        >
          <span className="mb-3 text-zinc-400 text-[10px] font-bold tracking-[0.18em]">
            {eyebrow}
          </span>
          <h1 className="m-0 text-zinc-950 text-[clamp(32px,4.5vw,52px)] leading-[1.06] tracking-[-0.045em]">
            {title}
          </h1>
          {description && (
            <p className="max-w-[620px] mt-3.5 text-zinc-500 text-[14px] leading-[1.75]">
              {description}
            </p>
          )}
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}

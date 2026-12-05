import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import Navbar from "../components/Navbar";
import { openAuthModal } from "../store/authSlice";

const features = [
  {
    n: "01",
    title: "Learn with direction",
    desc: "Follow a structured path for aptitude, core subjects, and technical interviews instead of guessing what to study next.",
  },
  {
    n: "02",
    title: "Practice by doing",
    desc: "Strengthen problem-solving through coding challenges and practice in multiple programming languages.",
  },
  {
    n: "03",
    title: "Understand your gaps",
    desc: "Use performance insights to identify weaker topics, review mistakes, and focus your attention wisely.",
  },
  {
    n: "04",
    title: "Improve consistently",
    desc: "Build a steady preparation routine with progress tracking and adaptive recommendations.",
  },
];

const steps = [
  ["01", "Assess", "Start with a skill check to understand your current level."],
  ["02", "Learn", "Work through focused topics and explanations at your own pace."],
  ["03", "Practice", "Solve questions and coding challenges to apply what you learn."],
  ["04", "Improve", "Review your performance and focus on the skills that need work."],
];

const containerClass =
  "w-[min(100%-64px,1100px)] max-[768px]:w-[calc(100%-40px)] mx-auto";
const eyebrowClass =
  "inline-block text-zinc-400 text-[10px] font-bold tracking-[0.18em] mb-4";

export default function About() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);

  return (
    <main className="min-h-screen bg-white text-zinc-950 font-sans">
      <Navbar />

      {/* ── HERO ── */}
      <section className="pt-[96px] pb-[84px] border-b border-zinc-200">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={containerClass}
        >
          <span className={eyebrowClass}>ABOUT LEARNLOOP</span>
          <h1 className="text-[clamp(38px,5vw,68px)] font-semibold tracking-[-0.055em] leading-[1.05] text-zinc-950 mb-5">
            Built for learners
            <br />
            <span className="text-zinc-400">serious about their careers.</span>
          </h1>
          <p className="text-zinc-500 text-[16px] leading-[1.8] max-w-[580px] m-0">
            LearnLoop is an AI-powered adaptive learning and competency
            assessment platform designed to help you understand your skills,
            close gaps, and prepare for real-world placement opportunities.
          </p>
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-[88px] border-b border-zinc-200">
        <div className={containerClass}>
          <span className={eyebrowClass}>WHAT WE OFFER</span>
          <h2 className="text-zinc-950 text-[clamp(24px,2.8vw,40px)] font-semibold tracking-[-0.045em] mt-[8px] mb-11">
            Four pillars of preparation
          </h2>

          <div className="grid grid-cols-2 max-[768px]:grid-cols-1 gap-px bg-zinc-200 border border-zinc-200 rounded-[14px] overflow-hidden">
            {features.map((f) => (
              <motion.div
                key={f.n}
                whileHover={{ backgroundColor: "#FAFAFA" }}
                transition={{ duration: 0.15 }}
                className="bg-white px-7 py-8"
              >
                <span className="block text-zinc-400 text-[11px] font-bold tracking-[0.08em] mb-4">
                  {f.n}
                </span>
                <h3 className="text-zinc-950 text-[16px] font-semibold tracking-[-0.025em] mb-[10px]">
                  {f.title}
                </h3>
                <p className="text-zinc-500 text-[13px] leading-[1.7] m-0">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-[88px] border-b border-zinc-200 bg-zinc-50">
        <div className={containerClass}>
          <span className={eyebrowClass}>HOW IT WORKS</span>
          <h2 className="text-zinc-950 text-[clamp(24px,2.8vw,40px)] font-semibold tracking-[-0.045em] mt-[8px] mb-11">
            A simple, proven journey
          </h2>

          <div className="flex flex-col gap-0 border border-zinc-200 rounded-[14px] overflow-hidden bg-white">
            {steps.map(([n, title, desc]) => (
              <div
                key={n}
                className="flex items-start gap-7 px-8 py-7 bg-white border-b border-zinc-100 last:border-b-0 transition-colors duration-200 hover:bg-zinc-50"
              >
                <div className="shrink-0 w-9 h-9 rounded-[8px] bg-zinc-100 border border-zinc-200 text-zinc-600 text-[11px] font-bold tracking-[0.05em] flex items-center justify-center">
                  {n}
                </div>
                <div>
                  <h3 className="text-zinc-950 text-[15px] font-semibold tracking-[-0.025em] mb-[6px]">
                    {title}
                  </h3>
                  <p className="text-zinc-500 text-[13px] leading-[1.65] m-0">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION ── */}
      <section className="py-[88px] border-b border-zinc-200">
        <div
          className={`${containerClass} grid grid-cols-2 max-[768px]:grid-cols-1 gap-[72px] max-[768px]:gap-6 items-start`}
        >
          <div>
            <span className={eyebrowClass}>OUR MISSION</span>
            <h2 className="text-zinc-950 text-[clamp(24px,2.8vw,40px)] font-semibold tracking-[-0.045em] mt-[8px] mb-0">
              Making great careers accessible.
            </h2>
          </div>
          <p className="text-zinc-500 text-[15px] leading-[1.8] m-0 pt-8 max-[768px]:pt-0">
            We believe every motivated learner deserves access to intelligent,
            structured guidance — not just those with connections or premium
            coaching. LearnLoop combines AI-powered analytics with curated
            content to give every student a fair shot at the opportunities they
            deserve.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-[96px] text-center">
        <div className={containerClass}>
          <h2 className="text-zinc-950 text-[clamp(28px,3.5vw,50px)] font-semibold tracking-[-0.045em] mb-8">
            Start your journey today.
          </h2>
          {userData ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center h-11 px-6 bg-zinc-950 text-white border border-zinc-950 rounded-[9px] text-[13px] font-semibold no-underline transition-colors hover:bg-zinc-800"
            >
              Go to Dashboard
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => dispatch(openAuthModal())}
              className="inline-flex items-center justify-center h-11 px-6 bg-zinc-950 text-white border border-zinc-950 rounded-[9px] text-[13px] font-semibold transition-colors hover:bg-zinc-800"
            >
              Get Started Free
            </button>
          )}
        </div>
      </section>
    </main>
  );
}

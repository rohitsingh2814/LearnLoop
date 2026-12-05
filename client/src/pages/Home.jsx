import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import Navbar from "../components/Navbar";
import { openAuthModal } from "../store/authSlice";

/* ── Value props shown on the right of the hero ── */
const valueProps = [
  { label: "Skill Assessment", desc: "Understand your current competency level." },
  { label: "Adaptive Learning", desc: "Personalised paths that evolve with you." },
  { label: "Career Intelligence", desc: "Job-role readiness & gap analysis." },
  { label: "Placement Prep", desc: "Mock tests, MCQs & coding challenges." },
];

/* ── How-it-works steps ── */
const steps = [
  { n: "01", title: "Assess", desc: "Start with a skill check to map your current level." },
  { n: "02", title: "Identify Gaps", desc: "Pinpoint the competencies holding you back." },
  { n: "03", title: "Practice", desc: "Targeted exercises, MCQs and coding challenges." },
  { n: "04", title: "Track Progress", desc: "Monitor improvement and prepare for opportunities." },
];

/* ── Feature cards ── */
const features = [
  { title: "Adaptive Learning", desc: "Content that adjusts to your pace and proficiency." },
  { title: "Competency Diagnostics", desc: "In-depth analysis of strengths and weaknesses." },
  { title: "Aptitude & Reasoning", desc: "Quantitative, logical and verbal practice sets." },
  { title: "Technical MCQs", desc: "Subject-wise quizzes across CS fundamentals." },
  { title: "Coding Practice", desc: "Live editor with test cases across languages." },
  { title: "Skill-gap Intelligence", desc: "AI-powered recommendations to close gaps fast." },
  { title: "AI-assisted Learning", desc: "Smart hints, explanations and study plans." },
  { title: "Job-role Matching", desc: "See readiness scores for target roles." },
];

const sectionInnerClass =
  "w-[min(100%-64px,1200px)] max-[640px]:w-[calc(100%-40px)] mx-auto";
const eyebrowClass =
  "inline-block text-zinc-400 text-[10px] font-bold tracking-[0.18em] mb-[16px]";
const heroBtnBaseClass =
  "min-h-[42px] px-5 inline-flex items-center justify-center rounded-[9px] text-[13px] font-semibold no-underline transition-colors duration-200 ease-in-out";
const primaryBtnClass =
  "bg-zinc-950 text-white border border-zinc-950 hover:bg-zinc-800 hover:border-zinc-800";
const secondaryBtnClass =
  "bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300";

const Home = () => {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);

  return (
    <div
      className="min-h-screen w-full bg-white text-zinc-950 font-sans overflow-x-clip relative"
      id="home"
    >
      <Navbar />

      {/* ══════════ HERO ══════════ */}
      <section className="w-[min(100%-64px,1280px)] max-[640px]:w-[calc(100%-40px)] min-h-[calc(100vh-72px)] max-[1024px]:min-h-0 mx-auto grid grid-cols-2 max-[1024px]:grid-cols-1 items-center gap-14 max-[1024px]:gap-10 py-16 max-[1024px]:py-14 max-[640px]:py-12">
        {/* Left */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <span className="inline-block text-zinc-400 text-[10px] font-semibold tracking-[0.18em] mb-5">
            AI-POWERED CAREER PLATFORM
          </span>

          <h1 className="text-zinc-950 text-[clamp(40px,4vw,64px)] max-[640px]:text-[clamp(36px,9.5vw,52px)] leading-[1.04] tracking-[-0.06em] font-semibold mb-5">
            Understand your skills.
            <br />
            <span className="text-zinc-400">Define your future.</span>
          </h1>

          <p className="max-w-[440px] text-zinc-500 text-[15px] leading-[1.75] mb-8">
            Discover your strengths, identify skill gaps, and build the
            competencies needed to achieve your career goals.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {userData ? (
              <Link
                to="/dashboard"
                className={`${heroBtnBaseClass} ${primaryBtnClass}`}
              >
                Open Dashboard
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(openAuthModal())}
                className={`${heroBtnBaseClass} ${primaryBtnClass}`}
              >
                Start Learning
              </button>
            )}
            <a
              href="#features"
              className={`${heroBtnBaseClass} ${secondaryBtnClass}`}
            >
              Explore Platform
            </a>
          </div>
        </motion.div>

        {/* Right — value props */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
          className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-8 max-[640px]:p-6 flex flex-col gap-6"
        >
          {valueProps.map((v) => (
            <div key={v.label} className="flex items-start gap-[14px]">
              <span className="w-[7px] h-[7px] shrink-0 rounded-full bg-zinc-950 mt-[7px]" />
              <div>
                <p className="text-zinc-950 text-[14px] font-semibold tracking-[-0.02em] mb-[3px]">
                  {v.label}
                </p>
                <p className="text-zinc-500 text-[13px] leading-[1.6] m-0">
                  {v.desc}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="border-t border-zinc-200 py-[96px]" id="how-it-works">
        <div className={sectionInnerClass}>
          <div className="mb-12">
            <span className={eyebrowClass}>HOW IT WORKS</span>
            <h2 className="text-zinc-950 text-[clamp(28px,3vw,44px)] font-semibold tracking-[-0.045em] leading-[1.1] mb-[12px]">
              Four steps to career readiness
            </h2>
            <p className="text-zinc-500 text-[15px] leading-[1.75] max-w-[520px] m-0">
              A simple, structured journey from assessment to placement-ready.
            </p>
          </div>

          <div className="grid grid-cols-4 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1 gap-px bg-zinc-200 border border-zinc-200 rounded-[14px] overflow-hidden">
            {steps.map((s) => (
              <motion.div
                key={s.n}
                whileHover={{ backgroundColor: "#FAFAFA" }}
                transition={{ duration: 0.15 }}
                className="bg-white px-7 py-8"
              >
                <span className="block text-zinc-400 text-[11px] font-bold tracking-[0.1em] mb-5">
                  {s.n}
                </span>
                <h3 className="text-zinc-950 text-[16px] font-semibold tracking-[-0.025em] mb-[10px]">
                  {s.title}
                </h3>
                <p className="text-zinc-500 text-[13px] leading-[1.65] m-0">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ FEATURES ══════════ */}
      <section
        className="border-t border-zinc-200 py-[96px] bg-zinc-50"
        id="features"
      >
        <div className={sectionInnerClass}>
          <div className="mb-12">
            <span className={eyebrowClass}>PLATFORM FEATURES</span>
            <h2 className="text-zinc-950 text-[clamp(28px,3vw,44px)] font-semibold tracking-[-0.045em] leading-[1.1] mb-[12px]">
              Everything you need to succeed
            </h2>
            <p className="text-zinc-500 text-[15px] leading-[1.75] max-w-[520px] m-0">
              A comprehensive toolkit for learners serious about their placement
              journey.
            </p>
          </div>

          <div className="grid grid-cols-4 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1 gap-px bg-zinc-200 border border-zinc-200 rounded-[14px] overflow-hidden">
            {features.map((f) => (
              <motion.div
                key={f.title}
                whileHover={{ backgroundColor: "#FAFAFA" }}
                transition={{ duration: 0.15 }}
                className="bg-white px-6 py-7"
              >
                <h3 className="text-zinc-950 text-[14px] font-semibold tracking-[-0.02em] mb-2">
                  {f.title}
                </h3>
                <p className="text-zinc-500 text-[12.5px] leading-[1.65] m-0">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ CTA ══════════ */}
      <section className="border-t border-zinc-200 py-[108px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`${sectionInnerClass} text-center`}
        >
          <span className="block text-zinc-400 text-[10px] font-bold tracking-[0.18em] mb-5">
            GET STARTED
          </span>
          <h2 className="text-zinc-950 text-[clamp(28px,3.5vw,50px)] font-semibold tracking-[-0.045em] mb-4">
            Ready to accelerate your career?
          </h2>
          <p className="text-zinc-500 leading-[1.75] max-w-[480px] mx-auto mb-8 text-[15px]">
            Join thousands of learners who use LearnLoop to close skill gaps and
            land their first developer role.
          </p>
          {userData ? (
            <Link
              to="/dashboard"
              className={`${heroBtnBaseClass} ${primaryBtnClass} min-h-[46px] px-7 text-[14px]`}
            >
              Go to Dashboard
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => dispatch(openAuthModal())}
              className={`${heroBtnBaseClass} ${primaryBtnClass} min-h-[46px] px-7 text-[14px]`}
            >
              Start for Free
            </button>
          )}
        </motion.div>
      </section>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="border-t border-zinc-200 bg-zinc-50 py-8">
        <div
          className={`${sectionInnerClass} flex items-center justify-between max-[640px]:flex-col max-[640px]:gap-[12px] max-[640px]:text-center`}
        >
          <span className="text-zinc-950 text-[14px] font-bold tracking-[-0.04em]">
            LearnLoop
          </span>
          <div className="flex items-center gap-6 text-[13px] text-zinc-500">
            <Link to="/about" className="hover:text-zinc-950">
              About
            </Link>
            <Link to="/contact" className="hover:text-zinc-950">
              Contact
            </Link>
          </div>
          <p className="text-zinc-400 text-[12px] m-0">
            © {new Date().getFullYear()} LearnLoop. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;

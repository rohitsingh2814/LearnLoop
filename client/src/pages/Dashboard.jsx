import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  Code2,
  FileUser,
  GraduationCap,
  Route,
  Trophy,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const modules = [
  {
    title: "Technical Skills",
    description: "DSA, core subjects, languages, MCQs and coding practice.",
    href: "/technical-skills",
    icon: Code2,
  },
  {
    title: "Aptitude",
    description: "Quantitative, reasoning, verbal and data interpretation tests.",
    href: "/aptitude",
    icon: BarChart3,
  },
  {
    title: "Learning Paths",
    description: "Structured SQL, Java, Python, React and DSA roadmaps.",
    href: "/learning-paths",
    icon: Route,
  },
  {
    title: "Resume Builder",
    description: "Create, preview and export a professional resume.",
    href: "/resume-builder",
    icon: FileUser,
  },
  {
    title: "Company Preparation",
    description: "Company-specific eligibility, questions and interview preparation.",
    href: "/company-preparation",
    icon: Building2,
  },
  {
    title: "Leaderboard",
    description: "View XP rankings, badges and learning streaks.",
    href: "/leaderboard",
    icon: Trophy,
  },
  {
    title: "Performance Analytics",
    description: "Explore test history, strengths, weaknesses and recommendations.",
    href: "/performance-analytics",
    icon: GraduationCap,
  },
];

export default function Dashboard() {
  const { userData } = useSelector((state) => state.auth);
  const firstName = userData?.name?.trim().split(/\s+/)[0] || "Learner";

  return (
    <div className="min-h-screen bg-amber-100/40 text-zinc-950 font-sans">
      <Navbar />

      <main className="w-[min(100%-64px,1200px)] max-[768px]:w-[calc(100%-40px)] mx-auto pt-14 pb-20 max-[768px]:pt-10 max-[768px]:pb-16">
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex items-end justify-between gap-6 mb-[38px] max-[768px]:items-start max-[768px]:flex-col"
        >
          <div>
            <span className="block mb-[10px] text-zinc-400 text-[10px] font-bold tracking-[0.18em]">
              STUDENT DASHBOARD
            </span>
            <h1 className="m-0 text-zinc-950 text-[clamp(32px,4vw,46px)] leading-[1.08] tracking-[-0.045em]">
              Welcome back, {firstName}
            </h1>
            <p className="mt-[10px] text-zinc-500 text-[14px]">
              Choose a module to continue your placement preparation.
            </p>
          </div>

          <Link
            to="/profile"
            className="min-h-[42px] inline-flex items-center gap-2 shrink-0 px-4 border border-zinc-200 rounded-[9px] bg-white text-zinc-800 text-[12px] font-semibold transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <BriefcaseBusiness size={16} />
            View profile
          </Link>
        </motion.header>

        <section
          className="grid grid-cols-2 max-[768px]:grid-cols-1 gap-[14px]"
          aria-label="LearnLoop modules"
        >
          {modules.map((module, index) => {
            const Icon = module.icon;

            return (
              <motion.div
                key={module.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: index * 0.03,
                  ease: "easeOut",
                }}
                whileHover={{ y: -2 }}
                className="min-[769px]:last:col-span-full"
              >
                <Link
                  to={module.href}
                  className="min-h-[142px] max-[480px]:min-h-[128px] grid grid-cols-[44px_minmax(0,1fr)_auto] max-[480px]:grid-cols-[40px_minmax(0,1fr)] items-start gap-4 p-6 max-[480px]:p-[18px] border border-zinc-200 rounded-[14px] bg-white text-zinc-950 no-underline shadow-2xs transition-colors hover:border-zinc-300 hover:bg-zinc-50/70 focus-visible:outline-2 focus-visible:outline-zinc-950 focus-visible:outline-offset-[3px]"
                >
                  <span className="w-11 h-11 max-[480px]:w-10 max-[480px]:h-10 grid place-items-center border border-zinc-200 rounded-[10px] bg-zinc-50 text-zinc-900">
                    <Icon size={20} />
                  </span>
                  <span className="flex flex-col gap-2 min-w-0">
                    <span className="text-zinc-950 text-[17px] font-semibold tracking-[-0.02em]">
                      {module.title}
                    </span>
                    <span className="text-zinc-500 text-[13px] leading-[1.65]">
                      {module.description}
                    </span>
                  </span>
                  <span
                    className="text-zinc-400 text-[18px] max-[480px]:hidden"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </section>
      </main>
      <Footer />
    </div>
  );
}

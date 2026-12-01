import { useEffect, useState } from "react";
import axios from "axios";
import { Link, Navigate } from "react-router-dom";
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
import Crosshair from "../components/Crosshair";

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
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchUser = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/auth/me`,
          { withCredentials: true }
        );

        if (active) {
          setUser(response.data?.user || null);
        }
      } catch (error) {
        if (active) {
          setUnauthorized(error.response?.status === 401);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchUser();

    return () => {
      active = false;
    };
  }, []);

  if (unauthorized) {
    return <Navigate to="/auth" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#080808] text-[#777777]">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Learner";

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans">
      <Navbar />
      <Crosshair />

      <main className="w-[min(100%-64px,1200px)] max-[768px]:w-[calc(100%-40px)] mx-auto pt-14 pb-20 max-[768px]:pt-10 max-[768px]:pb-16">
        <header className="flex items-end justify-between gap-6 mb-[38px] max-[768px]:items-start max-[768px]:flex-col">
          <div>
            <span className="block mb-[10px] text-[#555555] text-[10px] font-bold tracking-[0.18em]">
              STUDENT DASHBOARD
            </span>
            <h1 className="m-0 text-white text-[clamp(32px,4vw,48px)] leading-[1.08] tracking-[-0.055em]">
              Welcome back, {firstName}
            </h1>
            <p className="mt-[10px] text-[#777777] text-[14px]">
              Choose a module to continue your placement preparation.
            </p>
          </div>

          <Link
            to="/profile"
            className="min-h-[42px] inline-flex items-center gap-2 shrink-0 px-4 border border-[#303030] rounded-[9px] bg-transparent text-[#cccccc] text-[12px] font-semibold transition-all duration-200 ease-in-out hover:border-[#555555] hover:bg-[#141414] hover:text-white hover:-translate-y-px"
          >
            <BriefcaseBusiness size={16} />
            View profile
          </Link>
        </header>

        <section
          className="grid grid-cols-2 max-[768px]:grid-cols-1 gap-[14px]"
          aria-label="LearnLoop modules"
        >
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <Link
                key={module.title}
                to={module.href}
                className="group min-h-[146px] max-[480px]:min-h-[132px] grid grid-cols-[44px_minmax(0,1fr)_auto] max-[480px]:grid-cols-[40px_minmax(0,1fr)] items-start gap-4 p-6 max-[480px]:p-[18px] border border-[#292929] rounded-[14px] bg-[#111111] text-white no-underline transition-all duration-200 ease-in-out min-[769px]:last:col-span-full hover:border-[#454545] hover:bg-[#181818] hover:-translate-y-[3px] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px]"
              >
                <span className="w-11 h-11 max-[480px]:w-10 max-[480px]:h-10 grid place-items-center border border-[#303030] rounded-[10px] bg-[#1a1a1a] text-white">
                  <Icon size={20} />
                </span>
                <span className="flex flex-col gap-2 min-w-0">
                  <span className="text-white text-[17px] font-semibold tracking-[-0.02em]">
                    {module.title}
                  </span>
                  <span className="text-[#888888] text-[13px] leading-[1.65]">
                    {module.description}
                  </span>
                </span>
                <span
                  className="text-[#555555] text-[18px] transition-all duration-200 ease-in-out group-hover:text-white group-hover:translate-x-[3px] max-[480px]:hidden"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}

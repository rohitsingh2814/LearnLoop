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
import "./Dashboard.css";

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
      <div className="dashboard-state">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Learner";

  return (
    <div className="dashboard-page">
      <Navbar />
      <Crosshair />

      <main className="dashboard-main">
        <header className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">STUDENT DASHBOARD</span>
            <h1>Welcome back, {firstName}</h1>
            <p>Choose a module to continue your placement preparation.</p>
          </div>

          <Link to="/profile" className="dashboard-profile-link">
            <BriefcaseBusiness size={16} />
            View profile
          </Link>
        </header>

        <section className="dashboard-grid" aria-label="LearnLoop modules">
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <Link
                key={module.title}
                to={module.href}
                className="dashboard-module-card"
              >
                <span className="dashboard-module-icon">
                  <Icon size={20} />
                </span>
                <span className="dashboard-module-copy">
                  <span className="dashboard-module-title">{module.title}</span>
                  <span className="dashboard-module-description">
                    {module.description}
                  </span>
                </span>
                <span className="dashboard-module-arrow" aria-hidden="true">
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

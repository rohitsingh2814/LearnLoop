import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./ModulePage.css";

export default function ModulePage({ title, eyebrow = "LEARNLOOP MODULE", description, children }) {
  return (
    <div className="module-page">
      <Navbar />
      <main className="module-main">
        <Link to="/dashboard" className="module-back-link">
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <header className="module-header-card">
          <span className="module-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </header>

        {children}
      </main>
    </div>
  );
}

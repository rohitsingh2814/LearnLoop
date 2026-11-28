import "./About.css";
import Navbar from "../components/Navbar";
import Crosshair from "../components/Crosshair";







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

export default function About() {
  return (
    
    <main className="about-page">

    {/* Navbar  */}

    <Navbar/>
    <Crosshair/>

      {/* ── HERO ── */}
      <section className="about-hero">
        <div className="about-container">
          <span className="about-eyebrow">ABOUT LEARNLOOP</span>
          <h1>
            Built for learners<br />
            <span className="about-h1-muted">serious about their careers.</span>
          </h1>
          <p className="about-lead">
            LearnLoop is an AI-powered adaptive learning and competency assessment
            platform designed to help you understand your skills, close gaps, and
            prepare for real-world placement opportunities.
          </p>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="about-section">
        <div className="about-container">
          <span className="about-eyebrow">WHAT WE OFFER</span>
          <h2>Four pillars of preparation</h2>

          <div className="about-features-grid">
            {features.map((f) => (
              <div key={f.n} className="about-feature-card">
                <span className="about-feature-number">{f.n}</span>
                <h3 className="about-feature-title">{f.title}</h3>
                <p className="about-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="about-section about-section--alt">
        <div className="about-container">
          <span className="about-eyebrow">HOW IT WORKS</span>
          <h2>A simple, proven journey</h2>

          <div className="about-steps">
            {steps.map(([n, title, desc]) => (
              <div key={n} className="about-step">
                <div className="about-step-num">{n}</div>
                <div>
                  <h3 className="about-step-title">{title}</h3>
                  <p className="about-step-desc">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION ── */}
      <section className="about-section">
        <div className="about-container about-mission">
          <div>
            <span className="about-eyebrow">OUR MISSION</span>
            <h2>Making great careers accessible.</h2>
          </div>
          <p className="about-mission-text">
            We believe every motivated learner deserves access to intelligent, structured
            guidance — not just those with connections or premium coaching. LearnLoop
            combines AI-powered analytics with curated content to give every student a
            fair shot at the opportunities they deserve.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="about-cta">
        <div className="about-container about-cta-inner">
          <h2>Start your journey today.</h2>
          <a href="/auth" className="about-cta-btn">Get Started Free</a>
        </div>
      </section>

    </main>
  );
}

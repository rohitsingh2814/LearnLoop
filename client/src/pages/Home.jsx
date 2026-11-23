import { useRef } from "react";
import Crosshair from "../components/Crosshair";
import Navbar from "../components/Navbar";
import "./Home.css";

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

const Home = () => {
  const containerRef = useRef(null);

  return (
    <div className="home-page" id="home" ref={containerRef}>

      {/* ── React Bits Crosshair ── */}
      <Crosshair
        containerRef={containerRef}
        color="#ffffff"
        targetEffect="lock"
        thickness={1}
        opacity={0.5}
        smoothing={0.5}
        showCoordinates={true}
        lineStyle="solid"
        blendMode="normal"
        gap={0}
        fade={0}
        clickPulse={true}
        hideCursor={false}
      />

      <Navbar />

      {/* ══════════ HERO ══════════ */}
      <section className="hero-section">

        {/* Left */}
        <div className="hero-content">
          <span className="hero-tagline">AI-POWERED CAREER PLATFORM</span>

          <h1>
            Understand your skills.<br />
            <span className="hero-h1-muted">Define your future.</span>
          </h1>

          <p className="hero-subtitle">
            Discover your strengths, identify skill gaps, and build the
            competencies needed to achieve your career goals.
          </p>

          <div className="hero-buttons">
            <a href="/auth" className="hero-btn primary-btn">Start Learning</a>
            <a href="#features" className="hero-btn secondary-btn">Explore Platform</a>
          </div>
        </div>

        {/* Center — particle sphere */}
        {/* <div className="hero-visual">
          <CrystalizedBall
            preset="frost"
            size={0.90}
            crackle={0.3}
            fill={0.6}
            interactive
            hoverStrength={0.65}
            strands={3}
            flares={0.3}
            glow={0.6}
            sparks={0.2}
            particleCount={16000}
            motion="fall"
            particleShape="round"
            depth={0.8}
            sway={0.4}
            twinkle={0.4}
            haze={0.5}
            dustSpeed={0.7}
            speed={1}
            intro
            paused={false}
          />
        </div> */}

        {/* Right — value props */}
        <div className="hero-description">
          {valueProps.map((v) => (
            <div key={v.label} className="value-prop">
              <span className="value-dot" />
              <div>
                <p className="value-label">{v.label}</p>
                <p className="value-desc">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="home-section" id="how-it-works">
        <div className="section-inner">
          <div className="section-header-block">
            <span className="section-eyebrow">HOW IT WORKS</span>
            <h2>Four steps to career readiness</h2>
            <p className="section-lead">
              A simple, structured journey from assessment to placement-ready.
            </p>
          </div>

         <div className="steps-grid">
  {steps.map((s) => (
    <div key={s.n} className="step-card">
      <span className="step-number">{s.n}</span>
      <h3 className="step-title">{s.title}</h3>
      <p className="step-desc">{s.desc}</p>
    </div>
  ))}
</div>
        </div>
      </section>

      {/* ══════════ FEATURES ══════════ */}
      <section className="home-section home-section--alt" id="features">
        <div className="section-inner">
          <div className="section-header-block">
            <span className="section-eyebrow">PLATFORM FEATURES</span>
            <h2>Everything you need to succeed</h2>
            <p className="section-lead">
              A comprehensive toolkit for learners serious about their placement journey.
            </p>
          </div>

          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ CTA ══════════ */}
      <section className="cta-section">
        <div className="section-inner cta-inner">
          <span className="section-eyebrow">GET STARTED</span>
          <h2>Ready to accelerate your career?</h2>
          <p className="section-lead">
            Join thousands of learners who use LearnLoop to close skill gaps and
            land their first developer role.
          </p>
          <a href="/auth" className="hero-btn primary-btn cta-btn">
            Start for Free
          </a>
        </div>
      </section>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="site-footer">
        <div className="section-inner footer-inner">
          <span className="brand-mark-sm">LearnLoop</span>
          <p className="footer-copy">
            © {new Date().getFullYear()} LearnLoop. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default Home;
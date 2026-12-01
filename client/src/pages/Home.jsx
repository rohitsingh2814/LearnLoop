import { useRef } from "react";
import Crosshair from "../components/Crosshair";
import Navbar from "../components/Navbar";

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

const sectionInnerClass = "w-[min(100%-64px,1200px)] max-[640px]:w-[calc(100%-40px)] mx-auto";
const eyebrowClass = "inline-block text-[#444444] text-[10px] font-bold tracking-[0.18em] mb-[18px]";
const heroBtnBaseClass =
  "min-h-[42px] px-5 inline-flex items-center justify-center rounded-[9px] text-[13px] font-semibold no-underline transition-all duration-200 ease-in-out hover:-translate-y-0.5";
const primaryBtnClass =
  "bg-white text-[#080808] border border-white hover:bg-[#dddddd] hover:border-[#dddddd]";
const secondaryBtnClass =
  "bg-transparent text-[#cccccc] border border-[#333333] hover:bg-[#141414] hover:border-[#555555]";

const Home = () => {
  const containerRef = useRef(null);

  return (
    <div
      className="min-h-screen w-full bg-[#080808] text-white font-sans overflow-x-clip relative"
      id="home"
      ref={containerRef}
    >
      <Navbar />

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

      {/* ══════════ HERO ══════════ */}
      <section className="w-[min(100%-64px,1440px)] max-[640px]:w-[calc(100%-40px)] min-h-[calc(100vh-56px)] max-[1024px]:min-h-0 mx-auto grid grid-cols-3 max-[1024px]:grid-cols-2 max-[640px]:flex max-[640px]:flex-col items-center max-[640px]:items-stretch gap-0 max-[1024px]:gap-y-12 max-[640px]:gap-9 pb-16 max-[1024px]:pt-[72px] max-[1024px]:pb-24 max-[640px]:pt-12 max-[640px]:pb-[72px]">
        {/* Left */}
        <div className="z-[2] pr-6 max-[1024px]:pr-0 max-[1024px]:col-start-1 max-[1024px]:row-start-1">
          <span className="inline-block text-[#555555] text-[10px] font-semibold tracking-[0.18em] mb-6">
            AI-POWERED CAREER PLATFORM
          </span>

          <h1 className="text-white text-[clamp(40px,3.5vw,64px)] max-[640px]:text-[clamp(38px,10vw,56px)] leading-[1.04] tracking-[-0.065em] font-medium mb-5">
            Understand your skills.<br />
            <span className="text-[#555555]">Define your future.</span>
          </h1>

          <p className="max-w-[380px] text-[#777777] text-[15px] leading-[1.75] mb-9">
            Discover your strengths, identify skill gaps, and build the
            competencies needed to achieve your career goals.
          </p>

          <div className="flex items-center gap-3">
            <a href="/auth" className={`${heroBtnBaseClass} ${primaryBtnClass}`}>
              Start Learning
            </a>
            <a href="#features" className={`${heroBtnBaseClass} ${secondaryBtnClass}`}>
              Explore Platform
            </a>
          </div>
        </div>

        {/* Right — value props */}
        <div className="z-[2] pl-6 flex flex-col gap-6 max-[1024px]:col-span-full max-[1024px]:row-start-2 max-[1024px]:flex-row max-[1024px]:flex-wrap max-[1024px]:pl-0 max-[640px]:flex-col max-[640px]:gap-5">
          {valueProps.map((v) => (
            <div
              key={v.label}
              className="flex items-start gap-[14px] max-[1024px]:flex-1 max-[1024px]:min-w-[200px]"
            >
              <span className="w-[6px] h-[6px] shrink-0 rounded-full bg-white mt-[7px] shadow-[0_0_8px_rgba(255,255,255,0.25)]" />
              <div>
                <p className="text-[#dddddd] text-[14px] font-semibold tracking-[-0.02em] mb-[3px]">
                  {v.label}
                </p>
                <p className="text-[#666666] text-[12px] leading-[1.6] m-0">
                  {v.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="border-t border-[#1a1a1a] py-[100px]" id="how-it-works">
        <div className={sectionInnerClass}>
          <div className="mb-14">
            <span className={eyebrowClass}>HOW IT WORKS</span>
            <h2 className="text-white text-[clamp(28px,3vw,46px)] font-medium tracking-[-0.055em] leading-[1.1] mb-[14px]">
              Four steps to career readiness
            </h2>
            <p className="text-[#666666] text-[15px] leading-[1.75] max-w-[520px] m-0">
              A simple, structured journey from assessment to placement-ready.
            </p>
          </div>

          <div className="grid grid-cols-4 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1 gap-px bg-[#1a1a1a] border border-[#1a1a1a] rounded-[14px] overflow-hidden">
            {steps.map((s) => (
              <div
                key={s.n}
                className="bg-[#0d0d0d] px-7 py-8 transition-colors duration-200 ease-in-out hover:bg-[#111111]"
              >
                <span className="block text-[#333333] text-[11px] font-bold tracking-[0.1em] mb-5">
                  {s.n}
                </span>
                <h3 className="text-white text-[16px] font-semibold tracking-[-0.03em] mb-[10px]">
                  {s.title}
                </h3>
                <p className="text-[#666666] text-[13px] leading-[1.65] m-0">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ FEATURES ══════════ */}
      <section className="border-t border-[#1a1a1a] py-[100px] bg-[#0a0a0a]" id="features">
        <div className={sectionInnerClass}>
          <div className="mb-14">
            <span className={eyebrowClass}>PLATFORM FEATURES</span>
            <h2 className="text-white text-[clamp(28px,3vw,46px)] font-medium tracking-[-0.055em] leading-[1.1] mb-[14px]">
              Everything you need to succeed
            </h2>
            <p className="text-[#666666] text-[15px] leading-[1.75] max-w-[520px] m-0">
              A comprehensive toolkit for learners serious about their placement journey.
            </p>
          </div>

          <div className="grid grid-cols-4 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1 gap-px bg-[#1a1a1a] border border-[#1a1a1a] rounded-[14px] overflow-hidden">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-[#0a0a0a] px-6 py-7 transition-colors duration-200 ease-in-out hover:bg-[#0f0f0f]"
              >
                <h3 className="text-[#dddddd] text-[14px] font-semibold tracking-[-0.02em] mb-2">
                  {f.title}
                </h3>
                <p className="text-[#555555] text-[12px] leading-[1.65] m-0">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ CTA ══════════ */}
      <section className="border-t border-[#1a1a1a] py-[120px]">
        <div className={`${sectionInnerClass} text-center`}>
          <span className="block text-[#444444] text-[10px] font-bold tracking-[0.18em] mb-5">
            GET STARTED
          </span>
          <h2 className="text-white text-[clamp(28px,3.5vw,52px)] font-medium tracking-[-0.055em] mb-4">
            Ready to accelerate your career?
          </h2>
          <p className="text-[#666666] leading-[1.75] max-w-[480px] mx-auto mb-9 text-[15px]">
            Join thousands of learners who use LearnLoop to close skill gaps and
            land their first developer role.
          </p>
          <a
            href="/auth"
            className={`${heroBtnBaseClass} ${primaryBtnClass} min-h-[46px] px-7 text-[14px]`}
          >
            Start for Free
          </a>
        </div>
      </section>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="border-t border-[#1a1a1a] py-8">
        <div className={`${sectionInnerClass} flex items-center justify-between max-[640px]:flex-col max-[640px]:gap-[10px] max-[640px]:text-center`}>
          <span className="text-white text-[14px] font-bold tracking-[-0.04em]">
            LearnLoop
          </span>
          <span>About</span>
          <span>Contact</span>
          <p className="text-[#444444] text-[12px] m-0">
            © {new Date().getFullYear()} LearnLoop. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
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

const containerClass = "w-[min(100%-64px,1100px)] max-[768px]:w-[calc(100%-40px)] mx-auto";
const eyebrowClass = "inline-block text-[#444444] text-[10px] font-bold tracking-[0.18em] mb-5";

export default function About() {
  return (
    <main className="min-h-screen bg-[#080808] text-white font-sans">
      {/* Navbar  */}
      <Navbar />
      <Crosshair />

      {/* ── HERO ── */}
      <section className="pt-[100px] pb-[90px] border-b border-[#161616]">
        <div className={containerClass}>
          <span className={eyebrowClass}>ABOUT LEARNLOOP</span>
          <h1 className="text-[clamp(38px,5vw,72px)] font-medium tracking-[-0.065em] leading-[1.04] text-white mb-5">
            Built for learners<br />
            <span className="text-[#444444]">serious about their careers.</span>
          </h1>
          <p className="text-[#666666] text-[16px] leading-[1.8] max-w-[580px] m-0">
            LearnLoop is an AI-powered adaptive learning and competency assessment
            platform designed to help you understand your skills, close gaps, and
            prepare for real-world placement opportunities.
          </p>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-[90px] border-b border-[#161616]">
        <div className={containerClass}>
          <span className={eyebrowClass}>WHAT WE OFFER</span>
          <h2 className="text-white text-[clamp(24px,2.8vw,40px)] font-medium tracking-[-0.05em] mt-[10px] mb-12">
            Four pillars of preparation
          </h2>

          <div className="grid grid-cols-2 max-[768px]:grid-cols-1 gap-px bg-[#1a1a1a] border border-[#1a1a1a] rounded-[14px] overflow-hidden">
            {features.map((f) => (
              <div
                key={f.n}
                className="bg-[#0a0a0a] px-7 py-8 transition-colors duration-200 ease-in-out hover:bg-[#0f0f0f]"
              >
                <span className="block text-[#2e2e2e] text-[11px] font-bold tracking-[0.08em] mb-4">
                  {f.n}
                </span>
                <h3 className="text-[#dddddd] text-[16px] font-semibold tracking-[-0.025em] mb-[10px]">
                  {f.title}
                </h3>
                <p className="text-[#555555] text-[13px] leading-[1.7] m-0">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-[90px] border-b border-[#161616] bg-[#060606]">
        <div className={containerClass}>
          <span className={eyebrowClass}>HOW IT WORKS</span>
          <h2 className="text-white text-[clamp(24px,2.8vw,40px)] font-medium tracking-[-0.05em] mt-[10px] mb-12">
            A simple, proven journey
          </h2>

          <div className="flex flex-col gap-0 border border-[#1a1a1a] rounded-[14px] overflow-hidden">
            {steps.map(([n, title, desc]) => (
              <div
                key={n}
                className="flex items-start gap-7 px-8 py-7 bg-[#060606] border-b border-[#141414] last:border-b-0 transition-colors duration-200 ease-in-out hover:bg-[#0c0c0c]"
              >
                <div className="shrink-0 w-9 h-9 rounded-[8px] bg-[#111111] border border-[#252525] text-[#444444] text-[11px] font-bold tracking-[0.05em] flex items-center justify-center">
                  {n}
                </div>
                <div>
                  <h3 className="text-[#dddddd] text-[15px] font-semibold tracking-[-0.025em] mb-[6px]">
                    {title}
                  </h3>
                  <p className="text-[#555555] text-[13px] leading-[1.65] m-0">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION ── */}
      <section className="py-[90px] border-b border-[#161616]">
        <div className={`${containerClass} grid grid-cols-2 max-[768px]:grid-cols-1 gap-[72px] max-[768px]:gap-6 items-start`}>
          <div>
            <span className={eyebrowClass}>OUR MISSION</span>
            <h2 className="text-white text-[clamp(24px,2.8vw,40px)] font-medium tracking-[-0.05em] mt-[10px] mb-0">
              Making great careers accessible.
            </h2>
          </div>
          <p className="text-[#666666] text-[15px] leading-[1.8] m-0 pt-8 max-[768px]:pt-0">
            We believe every motivated learner deserves access to intelligent, structured
            guidance — not just those with connections or premium coaching. LearnLoop
            combines AI-powered analytics with curated content to give every student a
            fair shot at the opportunities they deserve.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-[100px] text-center">
        <div className={containerClass}>
          <h2 className="text-white text-[clamp(28px,3.5vw,52px)] font-medium tracking-[-0.055em] mb-8">
            Start your journey today.
          </h2>
          <a
            href="/auth"
            className="inline-flex items-center justify-center h-11 px-6 bg-white text-[#080808] border border-white rounded-[9px] text-[13px] font-semibold no-underline transition-all duration-200 ease-in-out hover:bg-[#dddddd] hover:-translate-y-0.5"
          >
            Get Started Free
          </a>
        </div>
      </section>
    </main>
  );
}

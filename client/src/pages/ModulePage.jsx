import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function ModulePage({ title, eyebrow = "LEARNLOOP MODULE", description, children }) {
  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans">
      <Navbar />
      <main className="w-[min(100%-64px,1200px)] max-[768px]:w-[calc(100%-40px)] mx-auto pt-12 pb-20">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mb-7 text-[#777777] text-[13px] font-medium no-underline transition-colors duration-200 ease-in-out hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <header className="min-h-[260px] max-[768px]:min-h-[220px] flex flex-col justify-end p-9 max-[768px]:p-6 border border-[#292929] rounded-[14px] bg-[#111111]">
          <span className="mb-3 text-[#555555] text-[10px] font-bold tracking-[0.18em]">
            {eyebrow}
          </span>
          <h1 className="m-0 text-white text-[clamp(34px,5vw,58px)] leading-[1.05] tracking-[-0.055em]">
            {title}
          </h1>
          {description && (
            <p className="max-w-[620px] mt-4 text-[#888888] text-[14px] leading-[1.75]">
              {description}
            </p>
          )}
        </header>

        {children}
      </main>
    </div>
  );
}

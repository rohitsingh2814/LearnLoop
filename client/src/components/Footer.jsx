import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-black py-8 text-white">
      <div className="mx-auto flex w-[min(100%-64px,1200px)] items-center justify-between gap-3 max-[640px]:w-[calc(100%-40px)] max-[640px]:flex-col max-[640px]:text-center">
        <span className="text-[14px] font-bold tracking-[-0.04em]">LearnLoop</span>
        <div className="flex items-center gap-6 text-[13px] text-zinc-300">
          <Link to="/about" className="transition-colors hover:text-white">About</Link>
          <Link to="/contact" className="transition-colors hover:text-white">Contact</Link>
        </div>
        <p className="m-0 text-[12px] text-zinc-400">
          © {new Date().getFullYear()} LearnLoop. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

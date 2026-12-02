
import { useEffect, useRef, useState } from "react";
import {  Link, NavLink, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ChevronDown,
  BookOpen,
  Code2,
  Brain,
  GraduationCap,
} from "lucide-react";


const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href:"/about"},
  { label: "Practice", href: "/practice" },
  { label: "Dashboard", href: "/dashboard" },
  {label: "Contact", href: "/contact"},
  {label: "Resume Builder", href: "/resume-builder"},
];

const LEARN_LINKS = [
  {
    label: "Learning Paths",
    description: "Build skills with structured roadmaps",
    href: "/learn",
    icon: GraduationCap,
  },
  {
    label: "Practice Questions",
    description: "Test your knowledge and improve",
    href: "/practice",
    icon: Brain,
  },
  {
    label: "Mock Interviews",
    description: "Prepare for real interview rounds",
    href: "/practice",
    icon: BookOpen,
  },
  {
  label: "Coding Compiler",
  description: "Write, compile and execute code",
  href: "/compiler",
  icon: Code2,
  newTab: true,
  },
];

const Navbar = () => {
  const [learnOpen, setLearnOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const learnMenuRef = useRef(null);
  const closeTimerRef = useRef(null);

  const location = useLocation();

  // Clear dropdown close timer
  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  // Schedule dropdown closing
  const scheduleClose = () => {
    cancelClose();

    closeTimerRef.current = setTimeout(() => {
      setLearnOpen(false);
      closeTimerRef.current = null;
    }, 180);
  };

  // Close menus when route changes, without setState inside an effect
  const closeMenus = () => {
    cancelClose();
    setLearnOpen(false);
    setMobileOpen(false);
  };

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        learnMenuRef.current &&
        !learnMenuRef.current.contains(event.target)
      ) {
        setLearnOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setLearnOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close menus on route changes through a navigation listener
  // No synchronous state update is performed inside an effect.
  const previousPathRef = useRef(location.pathname);

  useEffect(() => {
    previousPathRef.current = location.pathname;
  }, [location.pathname]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => cancelClose();
  }, []);

  return (
    <div className="sticky top-0 z-[1000] w-full border-b border-[rgba(255,255,255,0.07)] bg-[rgba(0,0,0,0)] backdrop-blur-[18px]">
      <header className="mx-auto flex min-h-[76px] w-[92%] max-w-[1440px] items-center justify-between gap-8 max-[720px]:min-h-[68px]">

        {/* LOGO */}
        <div className="shrink-0">
          <Link to="/" className="text-[30px] font-bold tracking-[-1px] text-white no-underline" onClick={closeMenus}>
            LearnLoop<span className="text-white">.</span>
          </Link>
        </div>

        {/* DESKTOP NAVIGATION */}
        <nav className="flex items-center justify-center gap-8 max-[900px]:gap-[19px] max-[720px]:hidden" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              end={link.href === "/"}
              onClick={closeMenus}
              className={({ isActive }) => `relative py-[10px] text-[13px] font-medium text-[#929292] no-underline transition-colors hover:text-white ${isActive ? "text-white after:absolute after:bottom-[2px] after:left-0 after:h-px after:w-full after:bg-white" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}

          {/* LEARN DROPDOWN */}
          <div
            className="relative"
            ref={learnMenuRef}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              className="relative flex items-center gap-[7px] border-0 bg-transparent py-[10px] text-[13px] font-medium text-[#929292] transition-colors hover:text-white"
              aria-expanded={learnOpen}
              aria-haspopup="true"
              aria-controls="learn-dropdown-menu"
              onClick={() => {
                cancelClose();
                setLearnOpen((previous) => !previous);
              }}
            >
              Learn

              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${learnOpen ? "rotate-180" : ""}`}
              />
            </button>

            {learnOpen && (
              <div
                className="absolute left-[-65px] top-[calc(100%+14px)] z-20 w-[300px] animate-fade rounded-[13px] border border-[#292929] bg-[#111111] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
                id="learn-dropdown-menu"
                role="menu"
              >
                {LEARN_LINKS.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.label}
                      to={item.href}
                      role="menuitem"
                      className="flex items-center gap-3 rounded-lg p-3 text-white no-underline transition-colors hover:bg-[#202020]"
                      onClick={closeMenus}
                      target={item.newTab ? "_blank" : undefined}
                      rel={item.newTab ? "noopener noreferrer" : undefined}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] border border-[#303030] bg-[#202020] text-white">
                        <Icon size={18} />
                      </span>

                      <span className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold">
                          {item.label}
                        </span>

                        <span className="text-[11px] leading-[1.4] text-[#777777]">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="flex items-center gap-[9px] max-[900px]:gap-[5px] max-[720px]:hidden">
          <Link
            to="/profile"
            className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] px-4 text-xs font-semibold text-[#aaaaaa] transition-colors hover:text-white max-[900px]:px-[11px]"
            onClick={closeMenus}
          >
            Profile
          </Link>

          <Link
            to="/auth"
            className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-[#333333] bg-transparent px-4 text-xs font-semibold text-white transition hover:border-[#555555] hover:bg-[#191919] max-[900px]:px-[11px]"
            onClick={closeMenus}
          >
            Log In
          </Link>

          <Link
            to="/auth"
            className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-white bg-white px-4 text-xs font-semibold text-[#080808] transition hover:-translate-y-px hover:bg-[#dddddd] max-[900px]:px-[11px]"
            onClick={closeMenus}
          >
            Get Started
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="hidden h-10 w-10 place-items-center rounded-lg border border-[#303030] bg-[#111111] text-white max-[720px]:grid"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((previous) => !previous)}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      {/* MOBILE NAVIGATION */}
      <div className={`overflow-hidden border-transparent opacity-0 transition-[max-height,opacity,border-color] duration-300 max-[720px]:block ${mobileOpen ? "max-h-[650px] border-t border-[#242424] opacity-100" : "max-h-0"}`}>
        <nav className="mx-auto flex w-[92%] flex-col gap-1 py-4 pb-[22px]" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              end={link.href === "/"}
              onClick={closeMenus}
              className={({ isActive }) =>
                isActive ? "flex w-full items-center justify-between rounded-[7px] bg-[#151515] px-[10px] py-[13px] text-sm text-white no-underline" : "flex w-full items-center justify-between rounded-[7px] px-[10px] py-[13px] text-sm text-[#999999] no-underline transition-colors hover:bg-[#151515] hover:text-white"
              }
            >
              {link.label}
            </NavLink>
          ))}

          <div>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-[7px] border-0 bg-transparent px-[10px] py-[13px] text-left text-sm text-[#999999] transition-colors hover:bg-[#151515] hover:text-white"
              aria-expanded={learnOpen}
              onClick={() => setLearnOpen((previous) => !previous)}
            >
              Learn
              <ChevronDown
                size={17}
                className={`transition-transform duration-200 ${learnOpen ? "rotate-180" : ""}`}
              />
            </button>

            {learnOpen && (
              <div className="flex flex-col pb-2 pl-[18px] pt-1">
                {LEARN_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="p-[11px] text-[13px] text-[#888888] no-underline hover:text-white"
                    onClick={closeMenus}
                    target={item.newTab ? "_blank" : undefined}
                    rel={item.newTab ? "noopener noreferrer" : undefined}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-[14px] grid grid-cols-2 gap-[9px] border-t border-[#292929] pt-4">
            <Link className="flex min-h-[42px] items-center justify-center rounded-[7px] border border-[#303030] text-xs text-white no-underline" to="/profile" onClick={closeMenus}>
              Profile
            </Link>

            <Link className="flex min-h-[42px] items-center justify-center rounded-[7px] border border-[#303030] text-xs text-white no-underline" to="/auth" onClick={closeMenus}>
              Log In
            </Link>

            <Link
              to="/auth"
              className="col-span-full flex min-h-[42px] items-center justify-center rounded-[7px] border border-white bg-white text-xs font-bold text-[#080808] no-underline"
              onClick={closeMenus}
            >
              Get Started
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;

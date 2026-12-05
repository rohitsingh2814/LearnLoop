import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import {
  Menu,
  X,
  ChevronDown,
  BookOpen,
  Code2,
  Brain,
  GraduationCap,
  LogOut,
} from "lucide-react";
import { logoutUser, openAuthModal } from "../store/authSlice";

const NAV_LINKS = [
  { label: "Home", href: "/", requiresAuth: false },
  { label: "About", href: "/about", requiresAuth: false },
  { label: "Practice", href: "/technical-skills", requiresAuth: true },
  { label: "Dashboard", href: "/dashboard", requiresAuth: true },
  { label: "Contact", href: "/contact", requiresAuth: false },
];

const LEARN_LINKS = [
  {
    label: "Learning Paths",
    description: "Build skills with structured roadmaps",
    href: "/learning-paths",
    icon: GraduationCap,
  },
  {
    label: "Practice Questions",
    description: "Test your knowledge and improve",
    href: "/technical-skills",
    icon: Brain,
  },
  {
    label: "Aptitude & Mocks",
    description: "Prepare for placement & aptitude rounds",
    href: "/aptitude",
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
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setLearnOpen(false);
      closeTimerRef.current = null;
    }, 180);
  };

  const closeMenus = () => {
    cancelClose();
    setLearnOpen(false);
    setMobileOpen(false);
  };

  const handleProtectedLinkClick = (event, requiresAuth) => {
    closeMenus();
    if (requiresAuth && userData == null) {
      event.preventDefault();
      dispatch(openAuthModal());
    }
  };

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

  const previousPathRef = useRef(location.pathname);

  useEffect(() => {
    previousPathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    return () => cancelClose();
  }, []);

  const firstName = userData?.name?.trim().split(/\s+/)[0] || "Account";

  return (
    <div className="sticky top-0 z-[1000] w-full border-b border-zinc-200 bg-white/90 backdrop-blur-md">
      <header className="mx-auto flex min-h-[72px] w-[92%] max-w-[1440px] items-center justify-between gap-8 max-[720px]:min-h-[64px]">
        {/* LOGO */}
        <div className="shrink-0">
          <Link
            to="/"
            className="text-[28px] font-bold tracking-[-1px] text-zinc-950 no-underline"
            onClick={closeMenus}
          >
            LearnLoop<span className="text-zinc-950">.</span>
          </Link>
        </div>

        {/* DESKTOP NAVIGATION */}
        <nav
          className="flex items-center justify-center gap-8 max-[900px]:gap-[19px] max-[720px]:hidden"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.href}
              end={link.href === "/"}
              onClick={(event) =>
                handleProtectedLinkClick(event, link.requiresAuth)
              }
              className={({ isActive }) =>
                `relative py-[10px] text-[13px] font-medium no-underline transition-colors ${
                  isActive
                    ? "text-zinc-950 after:absolute after:bottom-[2px] after:left-0 after:h-[1.5px] after:w-full after:bg-zinc-950"
                    : "text-zinc-500 hover:text-zinc-950"
                }`
              }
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
              className="relative flex items-center gap-[7px] border-0 bg-transparent py-[10px] text-[13px] font-medium text-zinc-500 transition-colors hover:text-zinc-950"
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
                className={`transition-transform duration-200 ${
                  learnOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {learnOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute left-[-65px] top-[calc(100%+12px)] z-20 w-[300px] rounded-[14px] border border-zinc-200 bg-white p-2 shadow-[0_18px_50px_rgba(15,23,42,0.1)]"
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
                        className="flex items-center gap-3 rounded-lg p-3 text-zinc-950 no-underline transition-colors hover:bg-zinc-100"
                        onClick={(event) => handleProtectedLinkClick(event, true)}
                        target={item.newTab && userData ? "_blank" : undefined}
                        rel={
                          item.newTab && userData
                            ? "noopener noreferrer"
                            : undefined
                        }
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] border border-zinc-200 bg-zinc-50 text-zinc-900">
                          <Icon size={18} />
                        </span>

                        <span className="flex flex-col gap-0.5">
                          <span className="text-[13px] font-semibold text-zinc-950">
                            {item.label}
                          </span>

                          <span className="text-[11px] leading-[1.4] text-zinc-500">
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="flex items-center gap-[9px] max-[900px]:gap-[5px] max-[720px]:hidden">
          <Link
            to="/profile"
            className="inline-flex min-h-[38px] items-center justify-center rounded-[8px] px-4 text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 max-[900px]:px-[11px]"
            onClick={(event) => handleProtectedLinkClick(event, true)}
          >
            {userData ? firstName : "Profile"}
          </Link>

          {userData ? (
            <button
              type="button"
              onClick={() => {
                closeMenus();
                dispatch(logoutUser());
              }}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[8px] border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 max-[900px]:px-[11px]"
            >
              <LogOut size={14} />
              Log Out
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  dispatch(openAuthModal());
                }}
                className="inline-flex min-h-[38px] items-center justify-center rounded-[8px] border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-50 max-[900px]:px-[11px]"
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  dispatch(openAuthModal());
                }}
                className="inline-flex min-h-[38px] items-center justify-center rounded-[8px] border border-zinc-950 bg-zinc-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 max-[900px]:px-[11px]"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="hidden h-10 w-10 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-950 max-[720px]:grid"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((previous) => !previous)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* MOBILE NAVIGATION */}
      <div
        className={`overflow-hidden border-transparent opacity-0 transition-[max-height,opacity,border-color] duration-300 max-[720px]:block ${
          mobileOpen
            ? "max-h-[650px] border-t border-zinc-200 bg-white opacity-100"
            : "max-h-0"
        }`}
      >
        <nav
          className="mx-auto flex w-[92%] flex-col gap-1 py-4 pb-[22px]"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.href}
              end={link.href === "/"}
              onClick={(event) =>
                handleProtectedLinkClick(event, link.requiresAuth)
              }
              className={({ isActive }) =>
                isActive
                  ? "flex w-full items-center justify-between rounded-[8px] bg-zinc-100 px-[10px] py-[13px] text-sm font-medium text-zinc-950 no-underline"
                  : "flex w-full items-center justify-between rounded-[8px] px-[10px] py-[13px] text-sm text-zinc-600 no-underline transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              }
            >
              {link.label}
            </NavLink>
          ))}

          <div>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-[8px] border-0 bg-transparent px-[10px] py-[13px] text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              aria-expanded={learnOpen}
              onClick={() => setLearnOpen((previous) => !previous)}
            >
              Learn
              <ChevronDown
                size={17}
                className={`transition-transform duration-200 ${
                  learnOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {learnOpen && (
              <div className="flex flex-col pb-2 pl-[18px] pt-1">
                {LEARN_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="p-[11px] text-[13px] text-zinc-600 no-underline hover:text-zinc-950"
                    onClick={(event) => handleProtectedLinkClick(event, true)}
                    target={item.newTab && userData ? "_blank" : undefined}
                    rel={
                      item.newTab && userData
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-[14px] grid grid-cols-2 gap-[9px] border-t border-zinc-200 pt-4">
            <Link
              className="flex min-h-[42px] items-center justify-center rounded-[8px] border border-zinc-200 text-xs font-medium text-zinc-900 no-underline"
              to="/profile"
              onClick={(event) => handleProtectedLinkClick(event, true)}
            >
              {userData ? firstName : "Profile"}
            </Link>

            {userData ? (
              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  dispatch(logoutUser());
                }}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-[8px] border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-900"
              >
                <LogOut size={14} />
                Log Out
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    dispatch(openAuthModal());
                  }}
                  className="flex min-h-[42px] items-center justify-center rounded-[8px] border border-zinc-200 bg-white text-xs font-medium text-zinc-900"
                >
                  Log In
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    dispatch(openAuthModal());
                  }}
                  className="col-span-full flex min-h-[42px] items-center justify-center rounded-[8px] border border-zinc-950 bg-zinc-950 text-xs font-bold text-white"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;

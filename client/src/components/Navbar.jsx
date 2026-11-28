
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

import "./Navbar.css";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href:"/about"},
  { label: "Practice", href: "/practice" },
  { label: "Dashboard", href: "/dashboard" },
  {label: "Contact", href:"/contact"},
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
    <div className="navbar-wrapper">
      <header className="site-header">

        {/* LOGO */}
        <div className="nav-logo">
          <Link to="/" className="brand-mark" onClick={closeMenus}>
            LearnLoop<span className="brand-period">.</span>
          </Link>
        </div>

        {/* DESKTOP NAVIGATION */}
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              end={link.href === "/"}
              onClick={closeMenus}
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              {link.label}
            </NavLink>
          ))}

          {/* LEARN DROPDOWN */}
          <div
            className="nav-dropdown"
            ref={learnMenuRef}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              className="nav-dropdown-trigger"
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
                className={`nav-chevron ${
                  learnOpen ? "nav-chevron-open" : ""
                }`}
              />
            </button>

            {learnOpen && (
              <div
                className="learn-menu"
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
                      className="learn-menu-item"
                      onClick={closeMenus}
                      target={item.newTab ? "_blank" : undefined}
                      rel={item.newTab ? "noopener noreferrer" : undefined}
                    >
                      <span className="learn-menu-icon">
                        <Icon size={18} />
                      </span>

                      <span className="learn-menu-content">
                        <span className="learn-menu-title">
                          {item.label}
                        </span>

                        <span className="learn-menu-description">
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
        <div className="nav-actions">
          <Link
            to="/profile"
            className="nav-button nav-profile-button"
            onClick={closeMenus}
          >
            Profile
          </Link>

          <Link
            to="/auth"
            className="nav-button nav-button-muted"
            onClick={closeMenus}
          >
            Log In
          </Link>

          <Link
            to="/auth"
            className="nav-button nav-button-light"
            onClick={closeMenus}
          >
            Get Started
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((previous) => !previous)}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      {/* MOBILE NAVIGATION */}
      <div className={`mobile-nav ${mobileOpen ? "mobile-nav-open" : ""}`}>
        <nav aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              end={link.href === "/"}
              onClick={closeMenus}
              className={({ isActive }) =>
                isActive ? "mobile-nav-link active" : "mobile-nav-link"
              }
            >
              {link.label}
            </NavLink>
          ))}

          <div className="mobile-learn-section">
            <button
              type="button"
              className="mobile-learn-trigger"
              aria-expanded={learnOpen}
              onClick={() => setLearnOpen((previous) => !previous)}
            >
              Learn
              <ChevronDown
                size={17}
                className={learnOpen ? "nav-chevron-open" : ""}
              />
            </button>

            {learnOpen && (
              <div className="mobile-learn-links">
                {LEARN_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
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

          <div className="mobile-nav-actions">
            <Link to="/profile" onClick={closeMenus}>
              Profile
            </Link>

            <Link to="/auth" onClick={closeMenus}>
              Log In
            </Link>

            <Link
              to="/auth"
              className="mobile-get-started"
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

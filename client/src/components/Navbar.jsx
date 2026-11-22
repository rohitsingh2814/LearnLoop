import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Practice", href: "/practice" },
  { label: "Dashboard", href: "/dashboard" },
];

const Navbar = () => {
  const [learnOpen, setLearnOpen] = useState(false);
  const learnMenuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const location = useLocation();

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => setLearnOpen(false), 150);
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (learnMenuRef.current && !learnMenuRef.current.contains(e.target)) {
        setLearnOpen(false);
      }
    };
    const onEsc = (e) => { if (e.key === "Escape") setLearnOpen(false); };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  /* Close learn menu on route change */
  useEffect(() => { setLearnOpen(false); }, [location.pathname]);

  return (
    <div className="navbar-wrapper">
      <header className="site-header">

        {/* LEFT: LOGO */}
        <div className="nav-logo">
          <Link to="/" className="brand-mark">LearnLoop</Link>
        </div>

        {/* CENTER: NAV LINKS */}
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={location.pathname === link.href ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}

          {/* Learn dropdown */}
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
              aria-haspopup="menu"
              onClick={() => setLearnOpen((o) => !o)}
            >
              Learn
              <span className={`nav-chevron ${learnOpen ? "nav-chevron-open" : ""}`} />
            </button>

            {learnOpen && (
              <div className="learn-menu" role="menu">
                <Link to="/learn" role="menuitem" onClick={() => setLearnOpen(false)}>
                  Learning Paths
                </Link>
                <Link to="/practice" role="menuitem" onClick={() => setLearnOpen(false)}>
                  Practice Questions
                </Link>
                <Link to="/practice" role="menuitem" onClick={() => setLearnOpen(false)}>
                  Mock Interviews
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* RIGHT: AUTH ACTIONS */}
        <div className="nav-actions">
          <Link to="/profile" className="nav-button nav-profile-button">
            Profile
          </Link>
          <Link to="/auth" className="nav-button nav-button-muted">
            Log In
          </Link>
          <Link to="/auth" className="nav-button nav-button-light">
            Get Started
          </Link>
        </div>

      </header>
    </div>
  );
};

export default Navbar;

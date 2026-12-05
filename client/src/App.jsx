import "./index.css";
import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";

import { fetchCurrentUser } from "./store/authSlice";
import AuthModal from "./components/AuthModal";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import About from "./pages/About";
import Contact from "./components/Contact";
import Dashboard from "./pages/Dashboard";
import TechnicalSkills from "./pages/TechnicalSkills";
import Aptitude from "./pages/Aptitude";
import LearningPaths from "./pages/LearningPaths";
import ResumeBuilder from "./pages/ResumeBuilder";
import CompanyPreparation from "./pages/CompanyPreparation";
import Leaderboard from "./pages/Leaderboard";
import PerformanceAnalytics from "./pages/PerformanceAnalytics";
import Practice from "./pages/Practice";

// Load the compiler only when its route is opened
const Compiler = lazy(() => import("./pages/Compiler"));

export const serverUrl = "http://localhost:5000/";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <>
      <AuthModal />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/About" element={<About />} />
        <Route path="/about" element={<About />} />
        <Route path="/Contact" element={<Contact />} />
        <Route path="/contact" element={<Contact />} />

        {/* Authenticated service routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/technical-skills"
          element={
            <ProtectedRoute>
              <TechnicalSkills />
            </ProtectedRoute>
          }
        />
        <Route
          path="/aptitude"
          element={
            <ProtectedRoute>
              <Aptitude />
            </ProtectedRoute>
          }
        />
        <Route
          path="/learning-paths"
          element={
            <ProtectedRoute>
              <LearningPaths />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resume-builder"
          element={
            <ProtectedRoute>
              <ResumeBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company-preparation"
          element={
            <ProtectedRoute>
              <CompanyPreparation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/performance-analytics"
          element={
            <ProtectedRoute>
              <PerformanceAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/practice"
          element={
            <ProtectedRoute>
              <Practice />
            </ProtectedRoute>
          }
        />

        {/* Lazy-loaded compiler page (authenticated) */}
        <Route
          path="/compiler"
          element={
            <ProtectedRoute>
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm font-medium text-zinc-600">
                    Loading Coding Compiler...
                  </div>
                }
              >
                <Compiler />
              </Suspense>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;

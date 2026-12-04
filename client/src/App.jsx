import './index.css';
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './components/Contact';
import Dashboard from './pages/Dashboard';
import TechnicalSkills from './pages/TechnicalSkills';
import Aptitude from './pages/Aptitude';
import LearningPaths from './pages/LearningPaths';
import ResumeBuilder from './pages/ResumeBuilder';
import CompanyPreparation from './pages/CompanyPreparation';
import Leaderboard from './pages/Leaderboard';
import PerformanceAnalytics from './pages/PerformanceAnalytics';
import PracticeQuestions from './components/PracticeQuestions';


// Load the compiler only when its route is opened
const Compiler = lazy(() => import('./pages/Compiler'));

export const serverUrl = "http://localhost:5000/";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/technical-skills" element={<TechnicalSkills />} />
      <Route path="/aptitude" element={<Aptitude />} />
      <Route path="/learning-paths" element={<LearningPaths />} />
      <Route path="/resume-builder" element={<ResumeBuilder />} />
      <Route path="/company-preparation" element={<CompanyPreparation />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/performance-analytics" element={<PerformanceAnalytics />} />
      <Route path="/practice-questions" element={<PracticeQuestions/>}/>

      {/* Lazy-loaded compiler page */}
      <Route
        path="/compiler"
        element={
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: "100vh",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#0a0a0a",
                  color: "#ffffff",
                }}
              >
                Loading Coding Compiler...
              </div>
            }
          >
            <Compiler />
          </Suspense>
        }
      />

      <Route path="/About" element={<About />} />
      <Route path="/about" element={<About />} />
      <Route path="/Contact" element={<Contact />} />
      <Route path="/contact" element={<Contact />} />
    </Routes>
  );
};

export default App;
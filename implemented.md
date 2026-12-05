# LearnLoop — Implemented Features and Project Status

This document records what is currently implemented in the LearnLoop workspace. It separates working interactive behavior from static demonstrations and known incomplete integrations.

## 1. Stack and architecture

LearnLoop uses React 19, Vite, React Router, Tailwind CSS v4, Axios, Motion, Lucide/React Icons, Google OAuth, and Monaco Editor on the frontend. The original backend uses Node.js ES modules, Express, MongoDB/Mongoose, Google ID-token verification, JWT, HTTP-only cookies, CORS, and dotenv. A second Express service provides local Docker-based code execution.

The repository is organized into:

- client: React/Vite frontend.
- server: authentication and MongoDB backend.
- server/compiler-dev.js: separate compiler backend on port 5001.
- Dockerfiles and root Docker Compose configuration.
- COMPILER_SETUP.md: compiler setup and security notes.

## 2. Frontend bootstrapping and routes

client/src/main.jsx mounts React StrictMode, GoogleOAuthProvider, BrowserRouter, App, and the global stylesheet. The Google client ID is read from VITE_GOOGLE_CLIENT_ID.

App.jsx registers:

| Route | Current implementation |
|---|---|
| / | Home landing page. |
| /auth | Google authentication page. |
| /profile | Profile page and editor. |
| /dashboard | Authenticated module hub. |
| /technical-skills | Technical skill tracks. |
| /aptitude | Aptitude categories, mock tests, and sample MCQ. |
| /learning-paths | Subject roadmaps and lessons. |
| /resume-builder | Resume form and live preview. |
| /company-preparation | Company preparation cards. |
| /leaderboard | Ranking display. |
| /performance-analytics | Scores, progress, test history, and recommendations. |
| /practice-questions | PracticeQuestions placeholder. |
| /compiler | Lazy-loaded Monaco compiler. |
| /about and /About | About page. |
| /contact and /Contact | Contact page. |

The compiler is lazy-loaded with React lazy/Suspense and displays a loading fallback while its bundle is fetched.

## 3. Styling and design system

client/src/index.css implements the dark LearnLoop visual system.

Tailwind theme tokens include background, surface, card, card-hover, foreground, secondary, muted, subtle, border, border-hover, accent, and accent-hover colors. The theme also defines Inter as the main font and card/button radius tokens.

Global CSS provides:

- Reset and border-box sizing.
- Dark HTML and body backgrounds.
- Minimum viewport width of 320px.
- Smooth scrolling and custom scrollbars.
- Base heading, paragraph, link, list, image, form, and selection styling.
- Visible keyboard focus outlines.
- Disabled-control styling.
- Reduced-motion support.
- Containers, sections, buttons, cards, inputs, badges, dividers, progress bars, and fade-in animation.

The reported Tailwind IntelliSense suggestions were cleaned in the affected source files. Equivalent arbitrary values were replaced with canonical v4 utilities such as bg-background, bg-surface, text-muted, border-border, rounded-card, and standard decimal spacing utilities.

## 4. Shared components

### Navbar

Navbar.jsx provides:

- LearnLoop logo linking home.
- Desktop route navigation.
- Learn dropdown with icons and descriptions.
- Learning paths, practice, mock-interview, and compiler links.
- Profile, Log In, and Get Started actions.
- Responsive mobile navigation.
- Active route styling.
- Outside-click and Escape-key closing.
- Hover-delay closing for the desktop dropdown.
- Timer and event-listener cleanup.
- Compiler navigation in a new browser tab.

### ModulePage

ModulePage.jsx is a reusable page shell, not a standalone route. It supplies the Navbar, responsive centered content width, a Back to dashboard link, configurable eyebrow text, title, optional description, and a children slot.

Technical Skills, Aptitude, Learning Paths, Resume Builder, Company Preparation, Leaderboard, and Performance Analytics reuse this shell, which prevents duplicated navigation/header/layout code.

### Crosshair

Crosshair.jsx implements a custom interactive cursor/crosshair overlay with pointer/canvas behavior, configurable line styles/effects, cursor state handling, and cleanup. Home and Dashboard use it.

### Contact

Contact.jsx provides contact-information cards, email/message links, a responsive name/email/subject/message form, and a CTA linking to authentication. Submission currently prevents the browser default and logs form data; it does not send an email or API request.

### PracticeQuestions

PracticeQuestions.jsx is routed at /practice-questions but currently renders only an empty practice-question container.

## 5. Public pages and authentication

Home contains LearnLoop branding, hero content, calls to action, product feature sections, responsive styling, Navbar integration, and Crosshair integration.

About contains product narrative and platform positioning.

Auth contains Motion animation, LearnLoop branding, GoogleLogin, success/error callbacks, a credentialed Axios POST to /api/auth/google, redirect after success, and user-facing failure handling.

## 6. Authentication backend

POST /api/auth/google:

1. Validates that a Google credential was supplied.
2. Checks Google client and JWT configuration.
3. Verifies the Google ID token.
4. Reads Google ID, name, email, picture, and email verification state.
5. Rejects incomplete or unverified identities.
6. Finds an existing user by Google ID.
7. Creates a new student user when necessary.
8. Rejects an email conflict with another login method.
9. Rejects inactive accounts.
10. Signs a one-day JWT.
11. Stores it in an HTTP-only learnloop_token cookie.
12. Returns basic user information.

POST /api/auth/logout clears the session cookie.

authMiddleware.js reads the JWT cookie, rejects missing cookies, verifies the token, exposes the decoded user ID as req.userId, and returns 401 for invalid or expired sessions.

The User model stores Google ID, name, normalized email, profile picture, role, verification and active flags, username, headline, location, bio, goal, skills, and timestamps.

GET /api/auth/me is protected and returns identity, profile, goal, skills, role, verification, and creation information.

The current authRoutes.js contains two /me declarations with similar responses. These should be consolidated into one canonical route.

## 7. Dashboard and profile

Dashboard.jsx:

- Requests /api/auth/me with credentials.
- Shows loading and unauthorized states.
- Redirects unauthorized users to /auth.
- Displays the authenticated user’s first name.
- Shows responsive module cards for the main preparation areas.
- Links to profile and module routes.
- Uses Navbar and Crosshair.

Profile.jsx implements:

- Authenticated profile loading.
- Loading and error states.
- Profile picture and verification display.
- Member-since formatting.
- Course, learning-hour, streak, and XP statistic cards.
- Editable username, headline, location, bio, goal, and skills.
- Skill selection and deselection.
- Username validation: required, 3–30 characters, letters/numbers/underscores only.
- Bio validation up to 500 characters.
- Headline validation up to 100 characters.
- Save and error states.
- Original-profile snapshot for reset behavior.
- Smooth scrolling when editing begins.
- Disabled placeholders for future connected profiles.
- Responsive personal-information and preferences panels.

The frontend calls PUT /api/auth/profile while saving. No matching backend route currently exists, so profile saving is not fully connected end-to-end.

## 8. Learning modules and static data

dashboardData.js supplies technical skills, aptitude categories and mocks, a sample MCQ, SQL/Java/Python/React/DSA paths, resume data/templates, company data, leaderboard records, and performance data.

### Technical Skills

Cards are implemented for Java, Python, SQL, DSA, OOP, DBMS, Operating Systems, Computer Networks, and React. Each card shows level, practice-question count, progress percentage, progress bar, and Practice now styling. Values are static and the button does not yet open a practice workflow.

### Aptitude

Displays Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Data Interpretation. Static mock cards show category, duration, and sample score. The sample MCQ stores a selected option locally and displays selected/correct styling. There is no timer, score submission, question-bank API, or persistence.

### Learning Paths

Supports SQL, Java, Python, React, and DSA. Users can select a subject and Beginner/Intermediate/Advanced level, see completion percentage, and view level-specific lesson cards. Open lesson buttons are currently presentational.

### Company Preparation

Displays TCS, Infosys, Wipro, Accenture, Capgemini, IBM, and Cognizant with question counts, aptitude topics, technical topics, and interview descriptions. Open preparation kit buttons do not yet open detailed kits.

### Leaderboard

Displays static rank, initials, name, achievement, XP, and day streak. Weekly and Monthly controls update local state and the visible label, but do not load different ranking data.

### Performance Analytics

Displays overall performance, completed tests, study hours, current streak, subject scores, progress bars, a progress visualization, test history, and a personalized focus recommendation. It is currently static sample data, not analytics calculated from real attempts.

## 9. Resume Builder

ResumeBuilder.jsx implements:

- Editable name, role, email, phone, location, and summary.
- Classic, Modern, and Minimal template selection.
- Live preview.
- Education, skills, projects, and experience sections.
- Responsive form and preview layout.
- Template-specific visual styling.

The Preview & download PDF button is presentational. PDF generation and download are not implemented.

## 10. Coding compiler

Compiler.jsx provides a Monaco environment for Java, C++, and Python.

Implemented frontend behavior includes:

- Language-specific starter code and filenames.
- Separate source, input, and result state per language.
- Syntax highlighting, line numbers, folding, suggestions, auto-indent, bracket/quote closing, formatting, and bracket colorization.
- Custom input and output panels.
- Compilation output, standard output, and standard error sections.
- Accepted, compilation-error, runtime-error, timeout, output-limit, and service-error states.
- Loading state.
- Clear input and output.
- Reset source.
- Copy source.
- Download source.
- Fullscreen mode.
- Responsive editor/input/output panels.
- Draggable vertical editor-width divider.
- Draggable horizontal input/output divider.
- Resize constraints.
- Ctrl + Enter execution shortcut.
- Online/offline awareness.
- LocalStorage draft saving/restoration.
- Save status and storage-error handling.
- Accessibility labels, live output, and busy state.

The frontend calls http://127.0.0.1:5001/api/compiler/run.

Compiler API endpoints:

- GET /health.
- GET /.
- GET /api/compiler/languages.
- POST /api/compiler/run.

The controller accepts only java, cpp, and python; requires non-empty source; limits source to 50,000 characters; limits input to 10,000 characters; and permits one active execution.

The Docker runner creates a unique temporary container, sends source/input as Base64, compiles or interprets the program, disables networking, limits memory to 512 MiB, limits CPU to one core, limits processes to 64, drops capabilities, uses no-new-privileges, runs as non-root, uses a read-only root filesystem plus temporary filesystems, applies compilation/execution timeouts, caps output at 64 KiB, captures stdout/stderr, inspects exit status, and removes the container during cleanup.

Returned states include Accepted, Compilation Error, Runtime Error, Time or Resource Limit Exceeded, Time Limit Exceeded, Output Limit Exceeded, and service failure. Runtime and memory fields are included but currently null.

The compiler is intended for trusted local/capstone use, not unrestricted public hostile-code execution.

## 11. Server and infrastructure

server/index.js loads environment variables, configures DNS for MongoDB Atlas SRV resolution, configures credentialed CORS, parses JSON/cookies, exposes health/root responses, mounts authentication routes, connects to MongoDB, and listens on port 5000.

The original backend requires MONGODB_URI and exits when database connection fails.

server/compiler-dev.js runs separately on 127.0.0.1:5001, restricts browser origins to the frontend, limits JSON requests to 512 KB, mounts compiler routes, and does not require MongoDB.

Docker Compose defines client and original-server development services with separate builds, source mounts, exposed ports, and server environment-file support. The compiler is documented as a host process because it needs local Docker Engine access.

Expected configuration:

~~~env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GOOGLE_CLIENT_ID=your_google_client_id
FRONTEND_URL=http://localhost:5173
~~~

~~~env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
~~~

Common commands are npm run dev, npm run build, npm run lint, npm run preview, node server/compiler-dev.js, and docker compose up --build.

## 12. Known limitations and remaining work

1. PracticeQuestions.jsx is empty.
2. Navbar uses /practice and /learn while registered routes are /practice-questions and /learning-paths.
3. Profile saving calls a backend route that does not exist yet.
4. /api/auth/me is declared twice.
5. Technical practice, lesson, and company-kit buttons do not launch detailed workflows.
6. Analytics and leaderboard data are static.
7. Resume PDF generation is not implemented.
8. Contact submission is frontend-only.
9. Aptitude selection is not scored or persisted.
10. There is no universal protected-route wrapper.
11. Compiler time and memory values are not measured.
12. Compiler sessions are not connected to the original authentication/database backend.
13. Public compiler deployment needs stronger isolation, authentication, rate limiting, and security review.
14. Learning progress and compiler drafts are not synchronized across devices.
15. Browser storage can be cleared or overwritten across tabs.
16. Full integration requires MongoDB, Google OAuth variables, Docker, frontend, original backend, and compiler backend.

## 13. Summary

### Working interactive implementations

- React/Vite shell and routing.
- Responsive navigation and shared module layout.
- Google authentication and JWT cookie sessions.
- Current-user endpoint and dashboard authorization check.
- Profile loading and frontend editing.
- Learning-path selection and level switching.
- Aptitude sample-question selection.
- Leaderboard period state.
- Resume form and live preview.
- Monaco compiler with local persistence.
- Java, C++, and Python Docker execution.
- Compiler validation, limits, output handling, and cleanup.
- Docker development setup.
- Tailwind v4 design tokens and canonical utility cleanup.

### Static frontend demonstrations

- Technical skill progress.
- Aptitude categories and mock tests.
- Company preparation.
- Performance analytics.
- Leaderboard records.
- Resume sample content.
- Contact form presentation.

### Remaining product work

- Real practice-question engine.
- Persistent assessments and progress.
- Lesson and company-kit detail workflows.
- Backend analytics and leaderboard services.
- Resume PDF export.
- Contact delivery service.
- Profile update API.
- Navigation-link alignment.
- Production-grade public compiler isolation.

Update this document whenever a feature becomes database-backed, a route/API is added, or a listed limitation is resolved.


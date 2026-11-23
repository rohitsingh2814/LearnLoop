export const technicalSkills = [
  { title: "Java", progress: 72, questions: 128, level: "Intermediate" },
  { title: "Python", progress: 68, questions: 116, level: "Intermediate" },
  { title: "SQL", progress: 84, questions: 92, level: "Advanced" },
  { title: "DSA", progress: 61, questions: 240, level: "Intermediate" },
  { title: "OOP", progress: 76, questions: 74, level: "Intermediate" },
  { title: "DBMS", progress: 79, questions: 88, level: "Advanced" },
  { title: "Operating Systems", progress: 58, questions: 96, level: "Beginner" },
  { title: "Computer Networks", progress: 64, questions: 102, level: "Intermediate" },
  { title: "React", progress: 70, questions: 108, level: "Intermediate" },
];

export const aptitudeCategories = [
  { title: "Quantitative Aptitude", topics: "Percentages, profit & loss, time and work", questions: 36 },
  { title: "Logical Reasoning", topics: "Puzzles, arrangements, syllogisms", questions: 30 },
  { title: "Verbal Ability", topics: "Grammar, reading, vocabulary", questions: 28 },
  { title: "Data Interpretation", topics: "Tables, charts and caselets", questions: 24 },
];

export const aptitudeMocks = [
  { title: "Foundation Aptitude", category: "Mixed", duration: "30 min", score: "82%" },
  { title: "Quantitative Sprint", category: "Quantitative", duration: "25 min", score: "76%" },
  { title: "Logical Reasoning Set", category: "Reasoning", duration: "35 min", score: "88%" },
];

export const sampleMcq = {
  question: "A person completes a job in 12 days. In how many days can two people complete the same job together?",
  options: ["3 days", "6 days", "8 days", "24 days"],
  answer: 1,
};

export const learningPaths = [
  {
    title: "SQL",
    completion: 78,
    levels: [
      { name: "Beginner", lessons: ["Database fundamentals", "SELECT and filtering", "Joins and aggregates"] },
      { name: "Intermediate", lessons: ["Subqueries", "Indexes", "Views and transactions"] },
      { name: "Advanced", lessons: ["Query optimization", "Stored procedures", "Normalization"] },
    ],
  },
  {
    title: "Java",
    completion: 64,
    levels: [
      { name: "Beginner", lessons: ["Java syntax", "Classes and objects", "Collections"] },
      { name: "Intermediate", lessons: ["Streams", "Exceptions", "Multithreading"] },
      { name: "Advanced", lessons: ["Design patterns", "JVM internals", "Spring basics"] },
    ],
  },
  {
    title: "Python",
    completion: 71,
    levels: [
      { name: "Beginner", lessons: ["Variables", "Control flow", "Functions"] },
      { name: "Intermediate", lessons: ["OOP", "Modules", "File handling"] },
      { name: "Advanced", lessons: ["Decorators", "Async Python", "Testing"] },
    ],
  },
  {
    title: "React",
    completion: 56,
    levels: [
      { name: "Beginner", lessons: ["JSX", "Components", "Props and state"] },
      { name: "Intermediate", lessons: ["Hooks", "Routing", "Context API"] },
      { name: "Advanced", lessons: ["Performance", "Testing", "State architecture"] },
    ],
  },
  {
    title: "DSA",
    completion: 60,
    levels: [
      { name: "Beginner", lessons: ["Arrays", "Strings", "Complexity"] },
      { name: "Intermediate", lessons: ["Recursion", "Trees", "Graphs"] },
      { name: "Advanced", lessons: ["Dynamic programming", "Greedy", "Advanced graphs"] },
    ],
  },
];

export const resumeSample = {
  personal: { name: "Aarav Sharma", role: "Frontend Developer", email: "aarav.sharma@example.com", phone: "+91 98765 43210", location: "Bengaluru, India" },
  summary: "Computer Science graduate building responsive, accessible web applications with React and modern JavaScript.",
  education: "B.Tech in Computer Science, 2022-2026",
  skills: ["JavaScript", "React", "SQL", "Java", "DSA"],
  projects: ["LearnLoop Dashboard", "Inventory Management System"],
  experience: ["Frontend Intern - WebWorks (2025)"],
};

export const resumeTemplates = [
  { name: "Classic", description: "Clean single-column professional layout" },
  { name: "Modern", description: "Balanced sections with a strong header" },
  { name: "Minimal", description: "Compact layout for technical roles" },
];

export const companies = [
  { name: "TCS", questions: 180, aptitude: ["Quantitative", "Reasoning", "Verbal"], technical: ["Java", "SQL", "OOP"], interview: "Technical and managerial rounds" },
  { name: "Infosys", questions: 210, aptitude: ["Puzzles", "Quantitative", "Verbal"], technical: ["DSA", "DBMS", "Java"], interview: "Technical, coding and HR rounds" },
  { name: "Wipro", questions: 165, aptitude: ["Quantitative", "Logical", "English"], technical: ["Python", "SQL", "OS"], interview: "Coding, technical and HR rounds" },
  { name: "Accenture", questions: 195, aptitude: ["Quantitative", "Reasoning", "Verbal"], technical: ["Java", "React", "DBMS"], interview: "Communication and technical rounds" },
  { name: "Capgemini", questions: 172, aptitude: ["Quantitative", "Reasoning", "Verbal"], technical: ["Java", "SQL", "CN"], interview: "Technical, games and HR rounds" },
  { name: "IBM", questions: 188, aptitude: ["Quantitative", "Puzzles", "Verbal"], technical: ["DSA", "Cloud", "SQL"], interview: "Coding, technical and HR rounds" },
  { name: "Cognizant", questions: 176, aptitude: ["Quantitative", "Logical", "Verbal"], technical: ["Java", "Python", "DBMS"], interview: "Technical and HR interviews" },
];

export const leaderboardStudents = [
  { rank: 1, name: "Aarav Sharma", xp: 9840, streak: 42, achievement: "Streak Master" },
  { rank: 2, name: "Meera Nair", xp: 9510, streak: 35, achievement: "DSA Champion" },
  { rank: 3, name: "Rohan Verma", xp: 9275, streak: 31, achievement: "Quiz Expert" },
  { rank: 4, name: "Ishita Rao", xp: 8940, streak: 28, achievement: "Consistent Learner" },
  { rank: 5, name: "Kabir Singh", xp: 8620, streak: 24, achievement: "Aptitude Ace" },
  { rank: 6, name: "Ananya Das", xp: 8315, streak: 21, achievement: "Fast Finisher" },
];

export const performance = {
  overall: 78,
  testsCompleted: 24,
  studyHours: 46,
  currentStreak: 12,
  subjects: [
    { name: "DSA", score: 74 },
    { name: "SQL", score: 86 },
    { name: "Java", score: 69 },
    { name: "Aptitude", score: 82 },
    { name: "OS", score: 66 },
  ],
  testHistory: [
    { title: "DSA Assessment", date: "18 Nov 2026", score: 74 },
    { title: "SQL Practice Test", date: "15 Nov 2026", score: 86 },
    { title: "Aptitude Mock", date: "12 Nov 2026", score: 82 },
    { title: "Java Fundamentals", date: "08 Nov 2026", score: 69 },
  ],
  progress: [
    { label: "Week 1", value: 48 },
    { label: "Week 2", value: 55 },
    { label: "Week 3", value: 62 },
    { label: "Week 4", value: 78 },
  ],
};

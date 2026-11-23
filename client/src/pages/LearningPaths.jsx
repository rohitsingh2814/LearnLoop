import { useState } from "react";
import ModulePage from "./ModulePage";
import { learningPaths } from "../data/dashboardData";

export default function LearningPaths() {
  const [activePath, setActivePath] = useState(learningPaths[0]);
  const [activeLevel, setActiveLevel] = useState("Beginner");
  const level = activePath.levels.find((item) => item.name === activeLevel) || activePath.levels[0];

  return (
    <ModulePage title="Learning Paths" description="Follow structured lessons from beginner to advanced.">
      <section className="module-section">
        <div className="path-tabs" role="tablist">
          {learningPaths.map((path) => (
            <button
              type="button"
              key={path.title}
              className={activePath.title === path.title ? "path-tab active" : "path-tab"}
              onClick={() => { setActivePath(path); setActiveLevel("Beginner"); }}
            >
              {path.title}
            </button>
          ))}
        </div>

        <article className="data-card path-overview">
          <div>
            <span className="module-eyebrow">CURRENT PATH</span>
            <h2>{activePath.title}</h2>
          </div>
          <div className="path-progress">
            <div className="progress-label"><span>Completion</span><strong>{activePath.completion}%</strong></div>
            <div className="progress-container"><div className="progress-bar" style={{ width: `${activePath.completion}%` }} /></div>
          </div>
        </article>

        <div className="level-tabs">
          {activePath.levels.map((item) => (
            <button type="button" key={item.name} className={activeLevel === item.name ? "level-tab active" : "level-tab"} onClick={() => setActiveLevel(item.name)}>
              {item.name}
            </button>
          ))}
        </div>

        <div className="lesson-list">
          {level.lessons.map((lesson, index) => (
            <article className="lesson-card" key={lesson}>
              <span className="lesson-number">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{lesson}</h3><p className="muted-meta">Lesson · 15 min</p></div>
              <button type="button" className="btn btn-secondary">Open</button>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

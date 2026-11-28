import { useState } from "react";
import ModulePage from "./ModulePage";
import { aptitudeCategories, aptitudeMocks, sampleMcq } from "../data/dashboardData";

export default function Aptitude() {
  const [selected, setSelected] = useState(null);

  return (
    <ModulePage title="Aptitude" description="Build speed and accuracy across aptitude test categories.">
      <section className="module-section">
        <div className="section-heading"><h2>Test categories</h2><p>Choose a topic for focused practice.</p></div>
        <div className="dashboard-card-grid aptitude-grid">
          {aptitudeCategories.map((category) => (
            <article className="data-card" key={category.title}>
              <h3>{category.title}</h3>
              <p className="muted-meta">{category.topics}</p>
              <strong className="metric-number">{category.questions}</strong>
              <p className="muted-meta">sample questions</p>
            </article>
          ))}
        </div>
      </section>

      <section className="module-section split-section">
        <div>
          <div className="section-heading"><h2>Mock tests</h2><p>Timed sample test cards.</p></div>
          <div className="compact-list">
            {aptitudeMocks.map((test) => (
              <article className="list-card" key={test.title}>
                <div><h3>{test.title}</h3><p className="muted-meta">{test.category} · {test.duration}</p></div>
                <strong>{test.score}</strong>
              </article>
            ))}
          </div>
        </div>
        <aside className="data-card mcq-card">
          <span className="badge">Sample MCQ</span>
          <h3>{sampleMcq.question}</h3>
          <div className="option-list">
            {sampleMcq.options.map((option, index) => (
              <button
                type="button"
                key={option}
                className={selected === index ? (index === sampleMcq.answer ? "option-button correct" : "option-button incorrect") : "option-button"}
                onClick={() => setSelected(index)}
              >
                {option}
              </button>
            ))}
          </div>
        </aside>
      </section>
    </ModulePage>
  );
}

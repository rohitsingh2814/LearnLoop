import ModulePage from "./ModulePage";
import { technicalSkills } from "../data/dashboardData";

export default function TechnicalSkills() {
  return (
    <ModulePage
      title="Technical Skills"
      description="Practice core subjects, programming languages and data structures."
    >
      <section className="module-section">
        <div className="section-heading">
          <h2>Skill tracks</h2>
          <p>Continue your topic-wise preparation.</p>
        </div>
        <div className="dashboard-card-grid">
          {technicalSkills.map((skill) => (
            <article className="data-card" key={skill.title}>
              <div className="data-card-header">
                <h3>{skill.title}</h3>
                <span className="badge">{skill.level}</span>
              </div>
              <p className="muted-meta">{skill.questions} practice questions</p>
              <div className="progress-label"><span>Progress</span><strong>{skill.progress}%</strong></div>
              <div className="progress-container"><div className="progress-bar" style={{ width: `${skill.progress}%` }} /></div>
              <button type="button" className="btn btn-secondary module-card-button">Practice now</button>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

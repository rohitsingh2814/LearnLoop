import ModulePage from "./ModulePage";
import { companies } from "../data/dashboardData";

export default function CompanyPreparation() {
  return (
    <ModulePage title="Company Preparation" description="Explore company-specific aptitude, technical and interview content.">
      <section className="module-section">
        <div className="dashboard-card-grid company-grid">
          {companies.map((company) => (
            <article className="data-card company-card" key={company.name}>
              <div className="data-card-header"><h2>{company.name}</h2><span className="badge">{company.questions} questions</span></div>
              <div className="company-topic">
                <strong>Aptitude</strong>
                <div className="resume-tags">{company.aptitude.map((topic) => <span key={topic}>{topic}</span>)}</div>
              </div>
              <div className="company-topic">
                <strong>Technical</strong>
                <div className="resume-tags">{company.technical.map((topic) => <span key={topic}>{topic}</span>)}</div>
              </div>
              <p className="company-interview"><strong>Interview:</strong> {company.interview}</p>
              <button type="button" className="btn btn-secondary module-card-button">Open preparation kit</button>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

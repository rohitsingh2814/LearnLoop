import ModulePage from "./ModulePage";
import { performance } from "../data/dashboardData";

export default function PerformanceAnalytics() {
  const maxScore = 100;

  return (
    <ModulePage title="Performance Analytics" description="Review scores, progress, strengths and areas for improvement.">
      <section className="analytics-stats">
        {[
          ["Overall performance", `${performance.overall}%`],
          ["Tests completed", performance.testsCompleted],
          ["Study hours", performance.studyHours],
          ["Current streak", `${performance.currentStreak} days`],
        ].map(([label, value]) => (
          <article className="profile-stat-box" key={label}><p className="profile-stat-val">{value}</p><p className="profile-stat-lbl">{label}</p></article>
        ))}
      </section>

      <section className="module-section analytics-grid">
        <article className="data-card chart-card">
          <div className="section-heading"><h2>Subject-wise scores</h2><p>Accuracy across key subjects.</p></div>
          <div className="bar-chart">
            {performance.subjects.map((subject) => (
              <div className="bar-row" key={subject.name}>
                <span>{subject.name}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(subject.score / maxScore) * 100}%` }} /></div>
                <strong>{subject.score}%</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="data-card chart-card">
          <div className="section-heading"><h2>Learning progress</h2><p>Monthly completion trend.</p></div>
          <div className="line-chart" aria-label="Learning progress line chart">
            {performance.progress.map((item) => (
              <div className="line-point" key={item.label}>
                <div className="line-value" style={{ height: `${item.value * 1.8}px` }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="module-section split-section">
        <div>
          <div className="section-heading"><h2>Test history</h2><p>Recent assessment scores.</p></div>
          <div className="compact-list">
            {performance.testHistory.map((test) => (
              <article className="list-card" key={test.title}><div><h3>{test.title}</h3><p className="muted-meta">{test.date}</p></div><strong>{test.score}%</strong></article>
            ))}
          </div>
        </div>
        <aside className="data-card recommendation-card">
          <span className="module-eyebrow">PERSONALIZED FOCUS</span>
          <h2>Recommended next</h2>
          <p>Strengthen Operating Systems and Java fundamentals, then take another timed mock test.</p>
          <button type="button" className="btn btn-primary">View learning plan</button>
        </aside>
      </section>
    </ModulePage>
  );
}

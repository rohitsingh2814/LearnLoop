import { useState } from "react";
import ModulePage from "./ModulePage";
import { resumeSample, resumeTemplates } from "../data/dashboardData";

export default function ResumeBuilder() {
  const [resume, setResume] = useState(resumeSample);
  const [template, setTemplate] = useState("Modern");

  const updatePersonal = (field, value) => {
    setResume((current) => ({ ...current, personal: { ...current.personal, [field]: value } }));
  };

  return (
    <ModulePage title="Resume Builder" description="Create and preview a resume using the sample frontend form.">
      <section className="resume-layout">
        <div className="resume-form">
          <div className="section-heading"><h2>Resume details</h2><p>Frontend preview with dummy data.</p></div>
          <div className="input-grid">
            {[
              ["name", "Full name"],
              ["role", "Professional title"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["location", "Location"],
            ].map(([field, label]) => (
              <div className="input-group" key={field}>
                <label className="input-label" htmlFor={`resume-${field}`}>{label}</label>
                <input id={`resume-${field}`} className="input" value={resume.personal[field]} onChange={(event) => updatePersonal(field, event.target.value)} />
              </div>
            ))}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="resume-summary">Professional summary</label>
            <textarea id="resume-summary" className="textarea" value={resume.summary} onChange={(event) => setResume((current) => ({ ...current, summary: event.target.value }))} />
          </div>

          <div className="template-list">
            {resumeTemplates.map((item) => (
              <button type="button" key={item.name} className={template === item.name ? "template-card active" : "template-card"} onClick={() => setTemplate(item.name)}>
                <strong>{item.name}</strong>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary">Preview & download PDF</button>
        </div>

        <aside className={`resume-preview template-${template.toLowerCase()}`}>
          <header>
            <h2>{resume.personal.name}</h2>
            <p>{resume.personal.role}</p>
            <div>{resume.personal.email} · {resume.personal.phone} · {resume.personal.location}</div>
          </header>
          <section><h3>Summary</h3><p>{resume.summary}</p></section>
          <section><h3>Education</h3><p>{resume.education}</p></section>
          <section><h3>Skills</h3><div className="resume-tags">{resume.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
          <section><h3>Projects</h3><ul>{resume.projects.map((project) => <li key={project}>{project}</li>)}</ul></section>
          <section><h3>Experience</h3><ul>{resume.experience.map((item) => <li key={item}>{item}</li>)}</ul></section>
        </aside>
      </section>
    </ModulePage>
  );
}

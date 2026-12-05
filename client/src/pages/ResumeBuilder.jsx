import { useState } from "react";
import ModulePage from "./ModulePage";
import { resumeSample, resumeTemplates } from "../data/dashboardData";

export default function ResumeBuilder() {
  const [resume, setResume] = useState(resumeSample);
  const [template, setTemplate] = useState("Modern");

  const updatePersonal = (field, value) => {
    setResume((current) => ({
      ...current,
      personal: { ...current.personal, [field]: value },
    }));
  };

  const previewSectionHeadingClass =
    "m-0 mb-2 text-[12px] uppercase tracking-[0.12em] text-zinc-900";
  const previewTextClass = "text-[12px] leading-[1.7] text-zinc-800";

  return (
    <ModulePage
      title="Resume Builder"
      description="Create and preview a resume using the sample frontend form."
    >
      <section className="grid grid-cols-[0.9fr_1.1fr] max-[960px]:grid-cols-1 gap-[14px] mt-6 items-start">
        <div className="p-[22px] border border-zinc-200 rounded-[14px] bg-white shadow-2xs">
          <div className="mb-[18px]">
            <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
              Resume details
            </h2>
            <p className="mt-[6px] text-zinc-500 text-[13px]">
              Frontend preview with dummy data.
            </p>
          </div>
          <div className="grid grid-cols-2 max-[640px]:grid-cols-1 gap-3">
            {[
              ["name", "Full name"],
              ["role", "Professional title"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["location", "Location"],
            ].map(([field, label]) => (
              <div
                className="input-group min-[641px]:last:col-span-full"
                key={field}
              >
                <label className="input-label" htmlFor={`resume-${field}`}>
                  {label}
                </label>
                <input
                  id={`resume-${field}`}
                  className="input"
                  value={resume.personal[field]}
                  onChange={(event) => updatePersonal(field, event.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="resume-summary">
              Professional summary
            </label>
            <textarea
              id="resume-summary"
              className="textarea"
              value={resume.summary}
              onChange={(event) =>
                setResume((current) => ({
                  ...current,
                  summary: event.target.value,
                }))
              }
            />
          </div>

          <div className="grid grid-cols-3 max-[640px]:grid-cols-1 gap-2 mb-[18px]">
            {resumeTemplates.map((item) => (
              <button
                type="button"
                key={item.name}
                className={`min-h-[82px] flex flex-col gap-[6px] p-3 border rounded-[9px] text-zinc-500 text-left transition-colors ${
                  template === item.name
                    ? "border-zinc-950 bg-zinc-50"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
                onClick={() => setTemplate(item.name)}
              >
                <strong className="text-zinc-950 text-[12px]">
                  {item.name}
                </strong>
                <span className="text-[10px] leading-[1.5]">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary">
            Preview & download PDF
          </button>
        </div>

        <aside
          className={`min-h-[620px] max-[640px]:min-h-[540px] p-[34px] max-[640px]:p-[22px] border border-zinc-200 bg-white text-zinc-950 shadow-sm ${
            template === "Minimal" ? "rounded-[4px]" : "rounded-[14px]"
          }`}
        >
          <header
            className={`pb-[18px] border-b border-zinc-200 ${
              template === "Classic" ? "text-center" : ""
            }`}
          >
            <h2 className="text-[30px] tracking-[-0.04em] text-zinc-950">
              {resume.personal.name}
            </h2>
            <p className="mt-1 mb-2 text-zinc-600 text-[14px]">
              {resume.personal.role}
            </p>
            <div className="text-[11px] text-zinc-500">
              {resume.personal.email} · {resume.personal.phone} ·{" "}
              {resume.personal.location}
            </div>
          </header>
          <section className="mt-[18px]">
            <h3 className={previewSectionHeadingClass}>Summary</h3>
            <p className={previewTextClass}>{resume.summary}</p>
          </section>
          <section className="mt-[18px]">
            <h3 className={previewSectionHeadingClass}>Education</h3>
            <p className={previewTextClass}>{resume.education}</p>
          </section>
          <section className="mt-[18px]">
            <h3 className={previewSectionHeadingClass}>Skills</h3>
            <div className="flex flex-wrap gap-[6px] mt-2">
              {resume.skills.map((skill) => (
                <span
                  key={skill}
                  className="py-[5px] px-2.5 border border-zinc-200 rounded-full bg-zinc-50 text-zinc-700 text-[10px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
          <section className="mt-[18px]">
            <h3 className={previewSectionHeadingClass}>Projects</h3>
            <ul className="list-disc pl-[18px]">
              {resume.projects.map((project) => (
                <li key={project} className={previewTextClass}>
                  {project}
                </li>
              ))}
            </ul>
          </section>
          <section className="mt-[18px]">
            <h3 className={previewSectionHeadingClass}>Experience</h3>
            <ul className="list-disc pl-[18px]">
              {resume.experience.map((item) => (
                <li key={item} className={previewTextClass}>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </section>
    </ModulePage>
  );
}

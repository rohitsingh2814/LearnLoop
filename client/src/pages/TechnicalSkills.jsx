import ModulePage from "./ModulePage";
import { technicalSkills } from "../data/dashboardData";

export default function TechnicalSkills() {
  return (
    <ModulePage
      title="Technical Skills"
      description="Practice core subjects, programming languages and data structures."
    >
      <section className="mt-6">
        <div className="mb-4.5">
          <h2 className="m-0 text-white text-[22px] leading-[1.2] tracking-[-0.035em]">
            Skill tracks
          </h2>
          <p className="mt-1.5 text-muted text-[13px]">
            Continue your topic-wise preparation.
          </p>
        </div>
        <div className="grid grid-cols-3 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-3.5">
          {technicalSkills.map((skill) => (
            <article
              className="p-5.5 border border-border rounded-card bg-[#111111]"
              key={skill.title}
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <h3 className="m-0 text-white tracking-[-0.025em]">
                  {skill.title}
                </h3>
                <span className="badge">{skill.level}</span>
              </div>
              <p className="text-muted text-[12px] m-0">
                {skill.questions} practice questions
              </p>
              <div className="flex justify-between mt-4.5 mb-2 text-muted text-[12px]">
                <span>Progress</span>
                <strong className="text-[#dddddd]">{skill.progress}%</strong>
              </div>
              <div className="progress-container">
                <div
                  className="progress-bar"
                  style={{ width: `${skill.progress}%` }}
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary w-full mt-4.5"
              >
                Practice now
              </button>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

import ModulePage from "./ModulePage";
import { companies } from "../data/dashboardData";

const tagClass =
  "py-[5px] px-2 border border-[#303030] rounded-full text-[#bbbbbb] bg-[#1a1a1a] text-[10px]";

export default function CompanyPreparation() {
  return (
    <ModulePage
      title="Company Preparation"
      description="Explore company-specific aptitude, technical and interview content."
    >
      <section className="mt-6">
        <div className="grid grid-cols-2 max-[640px]:grid-cols-1 gap-3.5">
          {companies.map((company) => (
            <article
              className="p-5.5 border border-border rounded-card bg-[#111111] min-h-[300px]"
              key={company.name}
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <h2 className="m-0 text-white tracking-[-0.025em]">
                  {company.name}
                </h2>
                <span className="badge">{company.questions} questions</span>
              </div>
              <div className="mt-[14px]">
                <strong className="text-[#cccccc] text-[12px]">Aptitude</strong>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {company.aptitude.map((topic) => (
                    <span className={tagClass} key={topic}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-[14px]">
                <strong className="text-[#cccccc] text-[12px]">Technical</strong>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {company.technical.map((topic) => (
                    <span className={tagClass} key={topic}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-4 mb-0 text-muted text-[12px] leading-[1.6]">
                <strong className="text-[#cccccc] text-[12px]">Interview:</strong>{" "}
                {company.interview}
              </p>
              <button
                type="button"
                className="btn btn-secondary w-full mt-4.5"
              >
                Open preparation kit
              </button>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

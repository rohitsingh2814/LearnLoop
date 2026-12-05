import { motion } from "motion/react";
import ModulePage from "./ModulePage";
import { companies } from "../data/dashboardData";

const tagClass =
  "py-[5px] px-2.5 border border-zinc-200 rounded-full text-zinc-700 bg-zinc-100 text-[10.5px] font-medium";

export default function CompanyPreparation() {
  return (
    <ModulePage
      title="Company Preparation"
      description="Explore company-specific aptitude, technical and interview content."
    >
      <section className="mt-6">
        <div className="grid grid-cols-2 max-[640px]:grid-cols-1 gap-[14px]">
          {companies.map((company) => (
            <motion.article
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="p-[22px] border border-zinc-200 rounded-[14px] bg-white min-h-[300px] shadow-2xs"
              key={company.name}
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <h2 className="m-0 text-zinc-950 tracking-[-0.025em]">
                  {company.name}
                </h2>
                <span className="badge">{company.questions} questions</span>
              </div>
              <div className="mt-[14px]">
                <strong className="text-zinc-800 text-[12px]">Aptitude</strong>
                <div className="flex flex-wrap gap-[6px] mt-2">
                  {company.aptitude.map((topic) => (
                    <span className={tagClass} key={topic}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-[14px]">
                <strong className="text-zinc-800 text-[12px]">Technical</strong>
                <div className="flex flex-wrap gap-[6px] mt-2">
                  {company.technical.map((topic) => (
                    <span className={tagClass} key={topic}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-4 mb-0 text-zinc-500 text-[12px] leading-[1.6]">
                <strong className="text-zinc-800 text-[12px]">
                  Interview:
                </strong>{" "}
                {company.interview}
              </p>
              <button
                type="button"
                className="btn btn-secondary w-full mt-[18px]"
              >
                Open preparation kit
              </button>
            </motion.article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

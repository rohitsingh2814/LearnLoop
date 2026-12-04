import { useState } from "react";
import ModulePage from "./ModulePage";
import { aptitudeCategories, aptitudeMocks, sampleMcq } from "../data/dashboardData";

export default function Aptitude() {
  const [selected, setSelected] = useState(null);

  return (
    <ModulePage title="Aptitude" description="Build speed and accuracy across aptitude test categories.">
      <section className="mt-6">
        <div className="mb-4.5">
          <h2 className="m-0 text-white text-[22px] leading-[1.2] tracking-[-0.035em]">
            Test categories
          </h2>
          <p className="mt-1.5 text-muted text-[13px]">
            Choose a topic for focused practice.
          </p>
        </div>
        <div className="grid grid-cols-4 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-3.5">
          {aptitudeCategories.map((category) => (
            <article
              className="p-5.5 border border-border rounded-card bg-[#111111]"
              key={category.title}
            >
              <h3 className="m-0 text-white tracking-[-0.025em]">
                {category.title}
              </h3>
              <p className="text-muted text-[12px] m-0">
                {category.topics}
              </p>
              <strong className="block mt-4.5 text-white text-[26px] tracking-[-0.04em]">
                {category.questions}
              </strong>
              <p className="text-muted text-[12px] m-0">sample questions</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-6 grid grid-cols-[1.35fr_0.65fr] max-[960px]:grid-cols-1 gap-3.5 items-start">
        <div>
          <div className="mb-4.5">
            <h2 className="m-0 text-white text-[22px] leading-[1.2] tracking-[-0.035em]">
              Mock tests
            </h2>
            <p className="mt-1.5 text-muted text-[13px]">
              Timed sample test cards.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {aptitudeMocks.map((test) => (
              <article
                className="min-h-19 flex items-center justify-between gap-4 py-4 px-4.5 border border-border rounded-[10px] bg-[#111111]"
                key={test.title}
              >
                <div>
                  <h3 className="m-0 mb-1 text-white text-[14px]">
                    {test.title}
                  </h3>
                  <p className="text-muted text-[12px] m-0">
                    {test.category} · {test.duration}
                  </p>
                </div>
                <strong className="text-white text-[14px]">{test.score}</strong>
              </article>
            ))}
          </div>
        </div>
        <aside className="p-5.5 border border-border rounded-card bg-[#111111]">
          <span className="badge">Sample MCQ</span>
          <h3 className="my-4.5 mx-0 text-white tracking-[-0.025em] leading-normal">
            {sampleMcq.question}
          </h3>
          <div className="flex flex-col gap-2">
            {sampleMcq.options.map((option, index) => {
              const isSelected = selected === index;
              const isCorrect = index === sampleMcq.answer;

              return (
                <button
                  type="button"
                  key={option}
                  className={`min-h-10.5 w-full px-3 border rounded-lg text-left transition-colors ${
                    isSelected
                      ? isCorrect
                        ? "border-subtle bg-[#1a1a1a] text-white"
                        : "border-subtle bg-[#1a1a1a] text-muted"
                      : "border-[#303030] bg-card text-[#aaaaaa] hover:border-subtle hover:bg-[#1a1a1a] hover:text-white"
                  }`}
                  onClick={() => setSelected(index)}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </aside>
      </section>
    </ModulePage>
  );
}

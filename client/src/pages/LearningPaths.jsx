import { useState } from "react";
import ModulePage from "./ModulePage";
import { learningPaths } from "../data/dashboardData";

export default function LearningPaths() {
  const [activePath, setActivePath] = useState(learningPaths[0]);
  const [activeLevel, setActiveLevel] = useState("Beginner");
  const level =
    activePath.levels.find((item) => item.name === activeLevel) ||
    activePath.levels[0];

  const tabClass = (active) =>
    `min-h-[38px] px-[14px] border rounded-[8px] text-[12px] font-semibold transition-colors ${
      active
        ? "border-zinc-950 bg-zinc-950 text-white"
        : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
    }`;

  return (
    <ModulePage
      title="Learning Paths"
      description="Follow structured lessons from beginner to advanced."
    >
      <section className="mt-6">
        <div
          className="flex items-center gap-2 flex-wrap mb-[14px]"
          role="tablist"
        >
          {learningPaths.map((path) => (
            <button
              type="button"
              key={path.title}
              className={tabClass(activePath.title === path.title)}
              onClick={() => {
                setActivePath(path);
                setActiveLevel("Beginner");
              }}
            >
              {path.title}
            </button>
          ))}
        </div>

        <article className="p-[22px] border border-zinc-200 rounded-[14px] bg-white shadow-2xs grid grid-cols-[1fr_280px] max-[640px]:grid-cols-1 items-end gap-6">
          <div>
            <span className="inline-block mb-3 text-zinc-400 text-[10px] font-bold tracking-[0.18em]">
              CURRENT PATH
            </span>
            <h2 className="m-0 text-zinc-950 text-[28px] tracking-[-0.025em]">
              {activePath.title}
            </h2>
          </div>
          <div>
            <div className="flex justify-between mt-[18px] mb-2 text-zinc-500 text-[12px]">
              <span>Completion</span>
              <strong className="text-zinc-900">{activePath.completion}%</strong>
            </div>
            <div className="progress-container">
              <div
                className="progress-bar"
                style={{ width: `${activePath.completion}%` }}
              />
            </div>
          </div>
        </article>

        <div className="flex items-center gap-2 flex-wrap my-[14px]">
          {activePath.levels.map((item) => (
            <button
              type="button"
              key={item.name}
              className={tabClass(activeLevel === item.name)}
              onClick={() => setActiveLevel(item.name)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {level.lessons.map((lesson, index) => (
            <article
              className="min-h-[82px] grid grid-cols-[44px_1fr_auto] max-[640px]:grid-cols-[36px_1fr] items-center gap-[14px] py-[14px] px-4 border border-zinc-200 rounded-[10px] bg-white shadow-2xs"
              key={lesson}
            >
              <span className="text-zinc-400 text-[12px] font-bold">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="m-0 mb-1 text-zinc-950 text-[14px]">{lesson}</h3>
                <p className="text-zinc-500 text-[12px] m-0">Lesson · 15 min</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary max-[640px]:col-span-full"
              >
                Open
              </button>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

import ModulePage from "./ModulePage";
import { performance } from "../data/dashboardData";

export default function PerformanceAnalytics() {
  const maxScore = 100;

  return (
    <ModulePage
      title="Performance Analytics"
      description="Review scores, progress, strengths and areas for improvement."
    >
      <section className="grid grid-cols-4 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-[14px] mt-6">
        {[
          ["Overall performance", `${performance.overall}%`],
          ["Tests completed", performance.testsCompleted],
          ["Study hours", performance.studyHours],
          ["Current streak", `${performance.currentStreak} days`],
        ].map(([label, value]) => (
          <article
            className="bg-white border border-zinc-200 rounded-[14px] p-5 shadow-2xs transition-colors hover:border-zinc-300"
            key={label}
          >
            <p className="text-[22px] font-bold text-zinc-950 tracking-[-0.03em] m-0">
              {value}
            </p>
            <p className="text-[12px] text-zinc-500 mt-1">{label}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid grid-cols-2 max-[960px]:grid-cols-1 gap-[14px] items-start">
        <article className="p-[22px] border border-zinc-200 rounded-[14px] bg-white min-h-[260px] shadow-2xs">
          <div className="mb-[18px]">
            <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
              Subject-wise scores
            </h2>
            <p className="mt-[6px] text-zinc-500 text-[13px]">
              Accuracy across key subjects.
            </p>
          </div>
          <div className="flex flex-col gap-[14px] mt-[22px]">
            {performance.subjects.map((subject) => (
              <div
                className="grid grid-cols-[82px_1fr_42px] max-[640px]:grid-cols-[70px_1fr_38px] items-center gap-[10px] text-zinc-600 text-[12px]"
                key={subject.name}
              >
                <span>{subject.name}</span>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-200">
                  <div
                    className="h-full rounded-[inherit] bg-zinc-950"
                    style={{ width: `${(subject.score / maxScore) * 100}%` }}
                  />
                </div>
                <strong className="text-zinc-900 text-right">
                  {subject.score}%
                </strong>
              </div>
            ))}
          </div>
        </article>

        <article className="p-[22px] border border-zinc-200 rounded-[14px] bg-white min-h-[260px] shadow-2xs">
          <div className="mb-[18px]">
            <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
              Learning progress
            </h2>
            <p className="mt-[6px] text-zinc-500 text-[13px]">
              Monthly completion trend.
            </p>
          </div>
          <div
            className="h-[180px] flex items-end justify-around gap-3 mt-[22px] px-3 border-b border-zinc-200 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_44px,#f4f4f5_45px)]"
            aria-label="Learning progress line chart"
          >
            {performance.progress.map((item) => (
              <div
                className="h-full flex flex-col justify-end items-center gap-2 text-zinc-500 text-[10px]"
                key={item.label}
              >
                <div
                  className="w-3 min-h-2 border border-zinc-950 rounded-t-full rounded-b-[2px] bg-zinc-950"
                  style={{ height: `${item.value * 1.8}px` }}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-6 grid grid-cols-[1.35fr_0.65fr] max-[960px]:grid-cols-1 gap-[14px] items-start">
        <div>
          <div className="mb-[18px]">
            <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
              Test history
            </h2>
            <p className="mt-[6px] text-zinc-500 text-[13px]">
              Recent assessment scores.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {performance.testHistory.map((test) => (
              <article
                className="min-h-[76px] flex items-center justify-between gap-4 py-4 px-[18px] border border-zinc-200 rounded-[10px] bg-white shadow-2xs"
                key={test.title}
              >
                <div>
                  <h3 className="m-0 mb-1 text-zinc-950 text-[14px]">
                    {test.title}
                  </h3>
                  <p className="text-zinc-500 text-[12px] m-0">{test.date}</p>
                </div>
                <strong className="text-zinc-950 text-[14px]">
                  {test.score}%
                </strong>
              </article>
            ))}
          </div>
        </div>
        <aside className="p-[22px] border border-zinc-200 rounded-[14px] bg-white min-h-[220px] flex flex-col justify-end shadow-2xs">
          <span className="mb-3 text-zinc-400 text-[10px] font-bold tracking-[0.18em]">
            PERSONALIZED FOCUS
          </span>
          <h2 className="my-2 mx-0 text-zinc-950 text-[22px] tracking-[-0.025em]">
            Recommended next
          </h2>
          <p className="mt-0 mx-0 mb-[18px] text-zinc-500 text-[13px] leading-[1.7]">
            Strengthen Operating Systems and Java fundamentals, then take
            another timed mock test.
          </p>
          <button type="button" className="btn btn-primary">
            View learning plan
          </button>
        </aside>
      </section>
    </ModulePage>
  );
}

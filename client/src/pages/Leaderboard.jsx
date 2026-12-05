import { useState } from "react";
import ModulePage from "./ModulePage";
import { leaderboardStudents } from "../data/dashboardData";

export default function Leaderboard() {
  const [period, setPeriod] = useState("Weekly");

  return (
    <ModulePage
      title="Leaderboard"
      description="Track XP, achievements and learning streak rankings."
    >
      <section className="mt-6">
        <div className="flex items-center gap-2 flex-wrap justify-between mb-[14px]">
          <div className="flex items-center gap-2 flex-wrap my-[14px]">
            {["Weekly", "Monthly"].map((item) => (
              <button
                type="button"
                key={item}
                className={`min-h-[38px] px-[14px] border rounded-[8px] text-[12px] font-semibold transition-colors ${
                  period === item
                    ? "border-zinc-950 bg-zinc-950 text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                }`}
                onClick={() => setPeriod(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span className="badge">{period} rankings</span>
        </div>

        <div className="flex flex-col gap-2">
          {leaderboardStudents.map((student) => (
            <article
              className="min-h-[78px] grid grid-cols-[42px_42px_1fr_90px_90px] max-[640px]:grid-cols-[38px_38px_1fr_62px] items-center gap-3 py-3 px-4 border border-zinc-200 rounded-[10px] bg-white shadow-2xs"
              key={student.rank}
            >
              <strong className="text-zinc-500 text-[12px] font-bold">
                #{student.rank}
              </strong>
              <div className="w-[42px] h-[42px] grid place-items-center border border-zinc-200 rounded-full bg-zinc-100 text-zinc-900 text-[11px] font-bold">
                {student.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </div>
              <div>
                <h3 className="m-0 mb-[3px] text-zinc-950 text-[14px]">
                  {student.name}
                </h3>
                <p className="text-zinc-500 text-[12px] m-0">
                  {student.achievement}
                </p>
              </div>
              <div className="flex flex-col text-right">
                <strong className="text-zinc-950 text-[13px]">
                  {student.xp.toLocaleString()}
                </strong>
                <span className="text-zinc-500 text-[10px]">XP</span>
              </div>
              <div className="flex flex-col text-right max-[640px]:hidden">
                <strong className="text-zinc-950 text-[13px]">
                  {student.streak}
                </strong>
                <span className="text-zinc-500 text-[10px]">day streak</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

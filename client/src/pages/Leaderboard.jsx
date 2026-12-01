import { useState } from "react";
import ModulePage from "./ModulePage";
import { leaderboardStudents } from "../data/dashboardData";

export default function Leaderboard() {
  const [period, setPeriod] = useState("Weekly");

  return (
    <ModulePage title="Leaderboard" description="Track XP, achievements and learning streak rankings.">
      <section className="mt-6">
        <div className="flex items-center gap-2 flex-wrap justify-between mb-[14px]">
          <div className="flex items-center gap-2 flex-wrap my-[14px]">
            {["Weekly", "Monthly"].map((item) => (
              <button
                type="button"
                key={item}
                className={`min-h-[38px] px-[14px] border rounded-[8px] text-[12px] font-semibold ${
                  period === item
                    ? "border-white bg-white text-[#080808]"
                    : "border-[#303030] bg-transparent text-[#888888]"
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
              className="min-h-[78px] grid grid-cols-[42px_42px_1fr_90px_90px] max-[640px]:grid-cols-[38px_38px_1fr_62px] items-center gap-3 py-3 px-4 border border-[#292929] rounded-[10px] bg-[#111111]"
              key={student.rank}
            >
              <strong className="text-[#777777] text-[12px] font-bold">
                #{student.rank}
              </strong>
              <div className="w-[42px] h-[42px] grid place-items-center border border-[#303030] rounded-full bg-[#1a1a1a] text-white text-[11px] font-bold">
                {student.name.split(" ").map((part) => part[0]).join("")}
              </div>
              <div>
                <h3 className="m-0 mb-[3px] text-white text-[14px]">
                  {student.name}
                </h3>
                <p className="text-[#777777] text-[12px] m-0">
                  {student.achievement}
                </p>
              </div>
              <div className="flex flex-col text-right">
                <strong className="text-white text-[13px]">
                  {student.xp.toLocaleString()}
                </strong>
                <span className="text-[#777777] text-[10px]">XP</span>
              </div>
              <div className="flex flex-col text-right max-[640px]:hidden">
                <strong className="text-white text-[13px]">
                  {student.streak}
                </strong>
                <span className="text-[#777777] text-[10px]">day streak</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

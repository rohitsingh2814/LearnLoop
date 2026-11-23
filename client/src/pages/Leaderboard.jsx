import { useState } from "react";
import ModulePage from "./ModulePage";
import { leaderboardStudents } from "../data/dashboardData";

export default function Leaderboard() {
  const [period, setPeriod] = useState("Weekly");

  return (
    <ModulePage title="Leaderboard" description="Track XP, achievements and learning streak rankings.">
      <section className="module-section">
        <div className="leaderboard-toolbar">
          <div className="level-tabs">
            {["Weekly", "Monthly"].map((item) => (
              <button type="button" key={item} className={period === item ? "level-tab active" : "level-tab"} onClick={() => setPeriod(item)}>{item}</button>
            ))}
          </div>
          <span className="badge">{period} rankings</span>
        </div>

        <div className="leaderboard-list">
          {leaderboardStudents.map((student) => (
            <article className="leaderboard-row" key={student.rank}>
              <strong className="rank-number">#{student.rank}</strong>
              <div className="student-avatar">{student.name.split(" ").map((part) => part[0]).join("")}</div>
              <div className="student-info"><h3>{student.name}</h3><p className="muted-meta">{student.achievement}</p></div>
              <div className="leaderboard-stat"><strong>{student.xp.toLocaleString()}</strong><span>XP</span></div>
              <div className="leaderboard-stat"><strong>{student.streak}</strong><span>day streak</span></div>
            </article>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}

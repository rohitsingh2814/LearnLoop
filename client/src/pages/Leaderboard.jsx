import { useCallback, useEffect, useState } from "react";
import ModulePage from "../components/ModulePage";
import { api, subscribeToRealtime } from "../services/api";

export default function Leaderboard() {
  const [period, setPeriod] = useState("Weekly");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLeaderboard = useCallback(async (selectedPeriod) => {
    try {
      const response = await api.get("/api/dashboard/leaderboard", {
        params: { period: selectedPeriod },
      });
      setStudents(response.data?.students || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load leaderboard rankings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/dashboard/leaderboard", { params: { period } })
      .then((response) => {
        if (!active) return;
        setStudents(response.data?.students || []);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load leaderboard rankings."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  useEffect(() => {
    return subscribeToRealtime({
      leaderboard_updated: () => {
        fetchLeaderboard(period);
      },
    });
  }, [period, fetchLeaderboard]);

  return (
    <ModulePage
      title="Leaderboard"
      description="Track live XP, achievements and learning streak rankings across all learners."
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
          <span className="badge">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live · {students.length} learners
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-[14px] border border-zinc-200 bg-white p-8 text-center text-[13px] text-zinc-500">
            Loading live leaderboard...
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {students.map((student) => (
              <article
                className={`min-h-[78px] grid grid-cols-[42px_42px_1fr_90px_90px] max-[640px]:grid-cols-[38px_38px_1fr_62px] items-center gap-3 py-3 px-4 border rounded-[10px] shadow-2xs ${
                  student.isCurrentUser
                    ? "border-zinc-950 bg-zinc-50"
                    : "border-zinc-200 bg-white"
                }`}
                key={student.id || student.rank}
              >
                <strong className="text-zinc-500 text-[12px] font-bold">
                  #{student.rank}
                </strong>
                <div className="w-[42px] h-[42px] grid place-items-center border border-zinc-200 rounded-full bg-zinc-100 text-zinc-900 text-[11px] font-bold">
                  {student.name
                    .split(" ")
                    .filter(Boolean)
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="m-0 mb-[3px] text-zinc-950 text-[14px]">
                    {student.name}
                    {student.isCurrentUser && (
                      <span className="ml-2 rounded-full bg-zinc-950 px-2 py-0.5 text-[10px] font-semibold text-white">
                        You
                      </span>
                    )}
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
        )}
      </section>
    </ModulePage>
  );
}

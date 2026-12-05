import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ModulePage from "../components/ModulePage";
import { api, subscribeToRealtime } from "../services/api";

export default function PerformanceAnalytics() {
  const maxScore = 100;
  const { userData } = useSelector((state) => state.auth);
  const currentUserId = userData?.id;

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      const response = await api.get("/api/dashboard/analytics");
      setAnalytics(response.data?.analytics || null);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load performance analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/dashboard/analytics")
      .then((response) => {
        if (!active) return;
        setAnalytics(response.data?.analytics || null);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load performance analytics."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return subscribeToRealtime({
      analytics_updated: (payload) => {
        if (!payload?.userId || payload.userId === currentUserId) {
          fetchAnalytics();
        }
      },
      profile_updated: (payload) => {
        if (!payload?.userId || payload.userId === currentUserId) {
          fetchAnalytics();
        }
      },
    });
  }, [currentUserId, fetchAnalytics]);

  return (
    <ModulePage
      title="Performance Analytics"
      description="Real-time scores, progress, strengths and personalized recommendations from your saved activity."
    >
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="badge">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Live database sync
        </span>
        {analytics?.updatedAt && (
          <span className="text-[12px] text-zinc-400">
            Updated {new Date(analytics.updatedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      )}

      {loading || !analytics ? (
        <div className="mt-6 rounded-[14px] border border-zinc-200 bg-white p-8 text-center text-[13px] text-zinc-500">
          Loading real-time performance analytics...
        </div>
      ) : (
        <>
          <section className="grid grid-cols-4 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-[14px] mt-4">
            {[
              ["Overall performance", `${analytics.overall}%`],
              ["Tests completed", analytics.testsCompleted],
              ["Study hours", `${analytics.studyHours} hrs`],
              ["Current streak", `${analytics.currentStreak} days`],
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
                  Live accuracy across your attempted topics & skill tracks.
                </p>
              </div>
              {analytics.subjects.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-zinc-400">
                  Complete a practice quiz or skill track to see subject scores.
                </div>
              ) : (
                <div className="flex flex-col gap-[14px] mt-[22px]">
                  {analytics.subjects.map((subject) => (
                    <div
                      className="grid grid-cols-[110px_1fr_42px] max-[640px]:grid-cols-[85px_1fr_38px] items-center gap-[10px] text-zinc-600 text-[12px]"
                      key={subject.name}
                    >
                      <span className="truncate">{subject.name}</span>
                      <div className="h-2 overflow-hidden rounded-full bg-zinc-200">
                        <div
                          className="h-full rounded-[inherit] bg-zinc-950 transition-all duration-300"
                          style={{
                            width: `${(subject.score / maxScore) * 100}%`,
                          }}
                        />
                      </div>
                      <strong className="text-zinc-900 text-right">
                        {subject.score}%
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="p-[22px] border border-zinc-200 rounded-[14px] bg-white min-h-[260px] shadow-2xs">
              <div className="mb-[18px]">
                <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
                  Attempt progression
                </h2>
                <p className="mt-[6px] text-zinc-500 text-[13px]">
                  Score trend across your recent quiz submissions.
                </p>
              </div>
              {analytics.progress.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-zinc-400">
                  No quiz submissions recorded yet.
                </div>
              ) : (
                <div
                  className="h-[180px] flex items-end justify-around gap-3 mt-[22px] px-3 border-b border-zinc-200 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_44px,#f4f4f5_45px)]"
                  aria-label="Learning progress line chart"
                >
                  {analytics.progress.map((item) => (
                    <div
                      className="h-full flex flex-col justify-end items-center gap-2 text-zinc-500 text-[10px]"
                      key={item.label}
                    >
                      <div
                        className="w-3 min-h-2 border border-zinc-950 rounded-t-full rounded-b-[2px] bg-zinc-950 transition-all duration-300"
                        style={{
                          height: `${Math.max(8, Math.round(item.value * 1.45))}px`,
                        }}
                        title={`${item.value}%`}
                      />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>

          <section className="mt-6 grid grid-cols-[1.35fr_0.65fr] max-[960px]:grid-cols-1 gap-[14px] items-start">
            <div>
              <div className="mb-[18px]">
                <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
                  Test history
                </h2>
                <p className="mt-[6px] text-zinc-500 text-[13px]">
                  Recent saved assessment scores ({analytics.testsCompleted} total).
                </p>
              </div>
              {analytics.testHistory.length === 0 ? (
                <div className="rounded-[12px] border border-zinc-200 bg-white p-6 text-[13px] text-zinc-500">
                  No completed assessments yet. Head to{" "}
                  <Link
                    to="/practice"
                    className="font-semibold text-zinc-950 underline"
                  >
                    Practice MCQs
                  </Link>{" "}
                  to take your first test.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {analytics.testHistory.map((test) => (
                    <article
                      className="min-h-[76px] flex items-center justify-between gap-4 py-4 px-[18px] border border-zinc-200 rounded-[10px] bg-white shadow-2xs"
                      key={test.id}
                    >
                      <div>
                        <h3 className="m-0 mb-1 text-zinc-950 text-[14px]">
                          {test.title}
                        </h3>
                        <p className="text-zinc-500 text-[12px] m-0">
                          {test.date} · {test.correct}/{test.total} correct
                        </p>
                      </div>
                      <strong className="text-zinc-950 text-[14px]">
                        {test.score}%
                      </strong>
                    </article>
                  ))}
                </div>
              )}
            </div>
            <aside className="p-[22px] border border-zinc-200 rounded-[14px] bg-white min-h-[220px] flex flex-col justify-end shadow-2xs">
              <span className="mb-3 text-zinc-400 text-[10px] font-bold tracking-[0.18em]">
                PERSONALIZED FOCUS ({analytics.xp} XP)
              </span>
              <h2 className="my-2 mx-0 text-zinc-950 text-[22px] tracking-[-0.025em]">
                Recommended next
              </h2>
              <p className="mt-0 mx-0 mb-[18px] text-zinc-500 text-[13px] leading-[1.7]">
                {analytics.recommendation}
              </p>
              <Link to="/practice" className="btn btn-primary no-underline">
                Practice MCQs now
              </Link>
            </aside>
          </section>
        </>
      )}
    </ModulePage>
  );
}

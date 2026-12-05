import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check } from "lucide-react";
import ModulePage from "../components/ModulePage";
import { api, subscribeToRealtime } from "../services/api";
import { fetchCurrentUser } from "../store/authSlice";

export default function LearningPaths() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);
  const currentUserId = userData?.id;

  const [paths, setPaths] = useState([]);
  const [activeTitle, setActiveTitle] = useState("");
  const [activeLevel, setActiveLevel] = useState("Beginner");
  const [loading, setLoading] = useState(true);
  const [updatingLesson, setUpdatingLesson] = useState("");
  const [error, setError] = useState("");

  const fetchPaths = useCallback(async () => {
    try {
      const response = await api.get("/api/dashboard/learning-paths");
      const loaded = response.data?.paths || [];
      setPaths(loaded);
      setActiveTitle((prev) =>
        loaded.some((p) => p.title === prev) ? prev : loaded[0]?.title || ""
      );
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load learning paths."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/dashboard/learning-paths")
      .then((response) => {
        if (!active) return;
        const loaded = response.data?.paths || [];
        setPaths(loaded);
        setActiveTitle((prev) =>
          loaded.some((p) => p.title === prev) ? prev : loaded[0]?.title || ""
        );
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load learning paths."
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
      profile_updated: (payload) => {
        if (!payload?.userId || payload.userId === currentUserId) {
          fetchPaths();
        }
      },
      analytics_updated: (payload) => {
        if (!payload?.userId || payload.userId === currentUserId) {
          fetchPaths();
        }
      },
    });
  }, [currentUserId, fetchPaths]);

  const activePath =
    paths.find((item) => item.title === activeTitle) || paths[0];
  const level =
    activePath?.levels?.find((item) => item.name === activeLevel) ||
    activePath?.levels?.[0];

  const handleToggleLesson = async (lesson) => {
    if (!activePath) return;
    try {
      setUpdatingLesson(lesson);
      await api.post("/api/dashboard/learning-paths/lesson", {
        pathTitle: activePath.title,
        lesson,
      });
      await fetchPaths();
      dispatch(fetchCurrentUser());
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update lesson progress."
      );
    } finally {
      setUpdatingLesson("");
    }
  };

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
      {error && (
        <div className="mt-6 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      )}

      {loading || !activePath ? (
        <div className="mt-6 rounded-[14px] border border-zinc-200 bg-white p-8 text-center text-[13px] text-zinc-500">
          Loading learning paths from database...
        </div>
      ) : (
        <section className="mt-6">
          <div
            className="flex items-center gap-2 flex-wrap mb-[14px]"
            role="tablist"
          >
            {paths.map((path) => (
              <button
                type="button"
                key={path.title}
                className={tabClass(activePath.title === path.title)}
                onClick={() => {
                  setActiveTitle(path.title);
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
                CURRENT PATH ({activePath.completedCount}/{activePath.totalLessons} LESSONS)
              </span>
              <h2 className="m-0 text-zinc-950 text-[28px] tracking-[-0.025em]">
                {activePath.title}
              </h2>
            </div>
            <div>
              <div className="flex justify-between mt-[18px] mb-2 text-zinc-500 text-[12px]">
                <span>Completion</span>
                <strong className="text-zinc-900">
                  {activePath.completion}%
                </strong>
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
            {level?.lessons.map((lesson, index) => {
              const isCompleted = level.completedLessons?.includes(lesson);
              return (
                <article
                  className="min-h-[82px] grid grid-cols-[44px_1fr_auto] max-[640px]:grid-cols-[36px_1fr] items-center gap-[14px] py-[14px] px-4 border border-zinc-200 rounded-[10px] bg-white shadow-2xs"
                  key={lesson}
                >
                  <span className="text-zinc-400 text-[12px] font-bold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="m-0 mb-1 text-zinc-950 text-[14px]">
                      {lesson}
                    </h3>
                    <p className="text-zinc-500 text-[12px] m-0">
                      Lesson · 15 min {isCompleted ? "· Completed" : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={updatingLesson === lesson}
                    onClick={() => handleToggleLesson(lesson)}
                    className={`btn max-[640px]:col-span-full ${
                      isCompleted ? "btn-primary" : "btn-secondary"
                    }`}
                  >
                    {isCompleted && <Check size={14} />}
                    {updatingLesson === lesson
                      ? "Saving..."
                      : isCompleted
                        ? "Completed"
                        : "Mark complete"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </ModulePage>
  );
}

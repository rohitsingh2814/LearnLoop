import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import ModulePage from "../components/ModulePage";
import { api, subscribeToRealtime } from "../services/api";
import { fetchCurrentUser } from "../store/authSlice";

export default function TechnicalSkills() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);
  const currentUserId = userData?.id;

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [practicing, setPracticing] = useState("");
  const [error, setError] = useState("");

  const fetchSkills = useCallback(async () => {
    try {
      const response = await api.get("/api/dashboard/skills");
      setSkills(response.data?.skills || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load technical skills."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/dashboard/skills")
      .then((response) => {
        if (!active) return;
        setSkills(response.data?.skills || []);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load technical skills."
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
          fetchSkills();
        }
      },
      profile_updated: (payload) => {
        if (!payload?.userId || payload.userId === currentUserId) {
          fetchSkills();
        }
      },
    });
  }, [currentUserId, fetchSkills]);

  const handlePractice = async (title) => {
    try {
      setPracticing(title);
      const response = await api.post(
        `/api/dashboard/skills/${encodeURIComponent(title)}/practice`
      );
      const updated = response.data?.skill;
      if (updated) {
        setSkills((prev) =>
          prev.map((item) => (item.title === title ? { ...item, ...updated } : item))
        );
      }
      dispatch(fetchCurrentUser());
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save practice progress.");
    } finally {
      setPracticing("");
    }
  };

  return (
    <ModulePage
      title="Technical Skills"
      description="Practice core subjects, programming languages and data structures."
    >
      <section className="mt-6">
        <div className="mb-[18px] flex items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
              Skill tracks
            </h2>
            <p className="mt-[6px] text-zinc-500 text-[13px]">
              Continue your topic-wise preparation ({skills.length} tracks).
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-[14px] border border-zinc-200 bg-white p-8 text-center text-[13px] text-zinc-500">
            Loading skill tracks from database...
          </div>
        ) : (
          <div className="grid grid-cols-3 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-[14px]">
            {skills.map((skill) => (
              <motion.article
                whileHover={{ y: -2 }}
                transition={{ duration: 0.16 }}
                className="p-[22px] border border-zinc-200 rounded-[14px] bg-white shadow-2xs"
                key={skill.title}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h3 className="m-0 text-zinc-950 tracking-[-0.02em]">
                    {skill.title}
                  </h3>
                  <span className="badge">{skill.level}</span>
                </div>
                <p className="text-zinc-500 text-[12px] m-0">
                  {skill.questions} practice questions
                </p>
                <div className="flex justify-between mt-[18px] mb-2 text-zinc-500 text-[12px]">
                  <span>Your progress</span>
                  <strong className="text-zinc-900">{skill.progress}%</strong>
                </div>
                <div className="progress-container">
                  <div
                    className="progress-bar"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>
                <button
                  type="button"
                  disabled={practicing === skill.title}
                  onClick={() => handlePractice(skill.title)}
                  className="btn btn-secondary w-full mt-[18px]"
                >
                  {practicing === skill.title
                    ? "Saving progress..."
                    : "Practice now (+10%)"}
                </button>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </ModulePage>
  );
}

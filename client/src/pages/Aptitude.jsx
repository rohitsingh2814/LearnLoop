import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import ModulePage from "../components/ModulePage";
import { api, subscribeToRealtime } from "../services/api";
import { fetchCurrentUser } from "../store/authSlice";

export default function Aptitude() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);
  const currentUserId = userData?.id;

  const [categories, setCategories] = useState([]);
  const [mocks, setMocks] = useState([]);
  const [sampleMcq, setSampleMcq] = useState(null);
  const [totalMcqs, setTotalMcqs] = useState(0);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAptitude = useCallback(async () => {
    try {
      const response = await api.get("/api/dashboard/aptitude");
      setCategories(response.data?.categories || []);
      setMocks(response.data?.mocks || []);
      setSampleMcq(response.data?.sampleMcq || null);
      setTotalMcqs(response.data?.totalMcqs || 0);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load aptitude data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/dashboard/aptitude")
      .then((response) => {
        if (!active) return;
        setCategories(response.data?.categories || []);
        setMocks(response.data?.mocks || []);
        setSampleMcq(response.data?.sampleMcq || null);
        setTotalMcqs(response.data?.totalMcqs || 0);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Unable to load aptitude data.");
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
          fetchAptitude();
        }
      },
    });
  }, [currentUserId, fetchAptitude]);

  const handleSampleAnswer = async (index) => {
    if (selected !== null || !sampleMcq) return;
    setSelected(index);
    try {
      await api.post("/api/mcqs/attempts", {
        mode: "Aptitude Quick Check",
        category: sampleMcq.category || "Quantitative Aptitude",
        correct: index === sampleMcq.answer ? 1 : 0,
        total: 1,
        durationMinutes: 1,
      });
      dispatch(fetchCurrentUser());
    } catch (err) {
      console.error("Unable to record quick check:", err);
    }
  };

  return (
    <ModulePage
      title="Aptitude"
      description="Build speed and accuracy across aptitude test categories."
    >
      {error && (
        <div className="mt-6 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 rounded-[14px] border border-zinc-200 bg-white p-8 text-center text-[13px] text-zinc-500">
          Loading aptitude categories from database...
        </div>
      ) : (
        <>
          <section className="mt-6">
            <div className="mb-[18px]">
              <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
                Test categories
              </h2>
              <p className="mt-[6px] text-zinc-500 text-[13px]">
                Choose a topic for focused practice ({totalMcqs} MCQs in database).
              </p>
            </div>
            <div className="grid grid-cols-4 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-[14px]">
              {categories.map((category) => (
                <motion.article
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.16 }}
                  className="p-[22px] border border-zinc-200 rounded-[14px] bg-white shadow-2xs"
                  key={category.title}
                >
                  <h3 className="m-0 text-zinc-950 tracking-[-0.02em]">
                    {category.title}
                  </h3>
                  <p className="text-zinc-500 text-[12px] m-0">
                    {category.topics}
                  </p>
                  <strong className="block mt-[18px] text-zinc-950 text-[26px] tracking-[-0.04em]">
                    {category.questions}
                  </strong>
                  <p className="text-zinc-500 text-[12px] m-0">
                    available questions
                  </p>
                </motion.article>
              ))}
            </div>
          </section>

          <section className="mt-6 grid grid-cols-[1.35fr_0.65fr] max-[960px]:grid-cols-1 gap-[14px] items-start">
            <div>
              <div className="mb-[18px]">
                <h2 className="m-0 text-zinc-950 text-[22px] leading-[1.2] tracking-[-0.03em]">
                  Mock tests
                </h2>
                <p className="mt-[6px] text-zinc-500 text-[13px]">
                  Timed sample test cards.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {mocks.map((test) => (
                  <article
                    className="min-h-[76px] flex items-center justify-between gap-4 py-4 px-[18px] border border-zinc-200 rounded-[10px] bg-white shadow-2xs"
                    key={test.title}
                  >
                    <div>
                      <h3 className="m-0 mb-1 text-zinc-950 text-[14px]">
                        {test.title}
                      </h3>
                      <p className="text-zinc-500 text-[12px] m-0">
                        {test.category} · {test.duration}
                      </p>
                    </div>
                    <strong className="text-zinc-950 text-[14px]">
                      {test.score}
                    </strong>
                  </article>
                ))}
              </div>
            </div>
            {sampleMcq && (
              <aside className="p-[22px] border border-zinc-200 rounded-[14px] bg-white shadow-2xs">
                <span className="badge">Sample MCQ</span>
                <h3 className="my-[18px] mx-0 text-zinc-950 tracking-[-0.02em] leading-[1.5]">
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
                        disabled={selected !== null}
                        className={`min-h-[42px] w-full px-3 border rounded-[8px] text-left text-[13px] transition-colors ${
                          isSelected
                            ? isCorrect
                              ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-medium"
                              : "border-red-300 bg-red-50 text-red-700"
                            : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950"
                        }`}
                        onClick={() => handleSampleAnswer(index)}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}
          </section>
        </>
      )}
    </ModulePage>
  );
}

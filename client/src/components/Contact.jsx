import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import { Mail, MessageCircle, MapPin, ArrowUpRight, Send } from "lucide-react";
import Navbar from "../components/Navbar";
import { openAuthModal } from "../store/authSlice";

const contactDetails = [
  {
    icon: Mail,
    title: "Email us",
    description: "For general questions and support",
    value: "learnloop.xyz@gmail.com",
    href: "mailto:learnloop@gmail.com",
  },
  {
    icon: MessageCircle,
    title: "Let's talk",
    description: "Have an idea or collaboration in mind?",
    value: "Send us a message",
    href: "mailto:support@learnloop.com",
  },
  {
    icon: MapPin,
    title: "Our platform",
    description: "Accessible from anywhere",
    value: "LearnLoop Online",
    href: null,
  },
];

const fieldClass =
  "w-full rounded-[9px] border border-zinc-200 bg-white px-[15px] py-[13px] text-[13px] text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:shadow-[0_0_0_3px_rgba(9,9,11,0.06)]";
const labelClass = "text-xs font-semibold text-zinc-700";
const eyebrowClass =
  "mb-5 inline-block text-[11px] font-bold tracking-[0.18em] text-zinc-400";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log("Contact form data:", formData);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen w-full overflow-x-hidden bg-white font-sans text-zinc-950">
        <section className="border-b border-zinc-200 py-[96px] max-[640px]:py-[68px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="mx-auto w-[min(100%-64px,1280px)] max-[640px]:w-[calc(100%-40px)]"
          >
            <span className={eyebrowClass}>GET IN TOUCH</span>
            <h1 className="m-0 text-[clamp(44px,6.5vw,78px)] font-semibold leading-[1.05] tracking-[-0.055em] text-zinc-950 max-[640px]:text-[42px] max-[640px]:tracking-[-0.04em]">
              Let's start a
              <br />
              <span className="text-zinc-400">conversation.</span>
            </h1>
            <p className="mt-6 max-w-[570px] text-base leading-[1.75] text-zinc-500 max-[640px]:text-sm">
              Have a question, suggestion, or idea? We'd love to hear from you.
              Reach out and let's make your learning journey better.
            </p>
          </motion.div>
        </section>

        <section className="py-[92px] max-[640px]:py-[64px]">
          <div className="mx-auto grid w-[min(100%-64px,1280px)] grid-cols-[0.9fr_1.1fr] items-start gap-[80px] max-[1024px]:gap-[35px] max-[640px]:w-[calc(100%-40px)] max-[640px]:grid-cols-1 max-[640px]:gap-[48px]">
            <div>
              <span className={eyebrowClass}>CONTACT INFORMATION</span>
              <h2 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.15] tracking-[-0.04em] text-zinc-950">
                We're here to
                <br />
                <span className="text-zinc-400">help you grow.</span>
              </h2>
              <p className="mb-9 mt-5 max-w-[430px] text-sm leading-[1.8] text-zinc-500">
                Whether you're facing an issue, exploring LearnLoop, or
                interested in working together, feel free to reach out.
              </p>
              <div className="flex flex-col gap-[14px]">
                {contactDetails.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.18 }}
                      className="flex items-start gap-[18px] rounded-[14px] border border-zinc-200 bg-zinc-50 p-5 transition-colors hover:border-zinc-300 hover:bg-white"
                      key={item.title}
                    >
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] border border-zinc-200 bg-white text-zinc-900">
                        <Icon size={20} />
                      </div>
                      <div>
                        <h3 className="m-0 mb-[4px] text-[15px] font-semibold text-zinc-950">
                          {item.title}
                        </h3>
                        <p className="m-0 mb-[8px] text-xs text-zinc-500">
                          {item.description}
                        </p>
                        {item.href ? (
                          <a
                            className="inline-flex items-center gap-[6px] text-[13px] font-medium text-zinc-900 no-underline hover:underline"
                            href={item.href}
                          >
                            {item.value}
                            <ArrowUpRight size={15} />
                          </a>
                        ) : (
                          <span className="inline-flex text-[13px] font-medium text-zinc-900">
                            {item.value}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
              className="rounded-[20px] border border-zinc-200 bg-zinc-50/70 p-[38px] shadow-xs max-[1024px]:p-[26px] max-[640px]:p-[22px]"
            >
              <span className={eyebrowClass}>SEND A MESSAGE</span>
              <h2 className="m-0 mb-3 text-[28px] tracking-[-0.03em] text-zinc-950 max-[640px]:text-2xl">
                Tell us what's on your mind.
              </h2>
              <p className="mb-8 text-[13px] leading-[1.7] text-zinc-500">
                Fill out the form below and we'll be ready to hear from you.
              </p>
              <form className="flex flex-col gap-[20px]" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-[16px] max-[1024px]:grid-cols-1">
                  <div className="flex flex-col gap-[8px]">
                    <label className={labelClass} htmlFor="contact-name">
                      Your name
                    </label>
                    <input
                      className={fieldClass}
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-[8px]">
                    <label className={labelClass} htmlFor="contact-email">
                      Email address
                    </label>
                    <input
                      className={fieldClass}
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-[8px]">
                  <label className={labelClass} htmlFor="contact-subject">
                    Subject
                  </label>
                  <input
                    className={fieldClass}
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder="What is this regarding?"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="flex flex-col gap-[8px]">
                  <label className={labelClass} htmlFor="contact-message">
                    Your message
                  </label>
                  <textarea
                    className={`${fieldClass} min-h-[140px] resize-y`}
                    id="contact-message"
                    name="message"
                    rows="5"
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2.5 rounded-[9px] border-0 bg-zinc-950 px-5 py-[14px] text-sm font-semibold text-white transition hover:bg-zinc-800"
                >
                  Send Message <Send size={16} />
                </button>
                <p className="-mt-2 m-0 text-[11px] leading-[1.6] text-zinc-400">
                  Your message is currently handled on the frontend. Backend or
                  email integration is required to send it.
                </p>
              </form>
            </motion.div>
          </div>
        </section>

        <section className="border-t border-zinc-200 bg-zinc-50 py-[70px] max-[640px]:py-[55px]">
          <div className="mx-auto flex w-[min(100%-64px,1280px)] items-center justify-between gap-[30px] max-[640px]:w-[calc(100%-40px)] max-[640px]:flex-col max-[640px]:items-start">
            <div>
              <span className={eyebrowClass}>KEEP MOVING FORWARD</span>
              <h2 className="m-0 text-[clamp(28px,4vw,42px)] leading-[1.2] tracking-[-0.04em] text-zinc-950">
                Your next opportunity
                <br />
                starts with preparation.
              </h2>
            </div>
            {userData ? (
              <Link
                to="/dashboard"
                className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-[9px] border border-zinc-950 bg-zinc-950 px-6 py-[14px] text-[13px] font-semibold text-white no-underline transition hover:bg-zinc-800"
              >
                Open Dashboard <ArrowUpRight size={17} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(openAuthModal())}
                className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-[9px] border border-zinc-950 bg-zinc-950 px-6 py-[14px] text-[13px] font-semibold text-white transition hover:bg-zinc-800"
              >
                Get Started <ArrowUpRight size={17} />
              </button>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

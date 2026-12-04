import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MessageCircle, MapPin, ArrowUpRight, Send } from "lucide-react";
import Navbar from "../components/Navbar";
import Crosshair from "./Crosshair";

const contactDetails = [
  { icon: Mail, title: "Email us", description: "For general questions and support", value: "learnloop.xyz@gmail.com", href: "mailto:learnloop@gmail.com" },
  { icon: MessageCircle, title: "Let's talk", description: "Have an idea or collaboration in mind?", value: "Send us a message", href: "mailto:support@learnloop.com" },
  { icon: MapPin, title: "Our platform", description: "Accessible from anywhere", value: "LearnLoop Online", href: null },
];

const fieldClass = "w-full rounded-button border border-[#303030] bg-background px-[15px] py-[14px] text-[13px] text-white outline-none transition placeholder:text-[#666666] focus:border-[#5cffc8] focus:shadow-[0_0_0_3px_rgba(92,255,200,0.08)]";
const labelClass = "text-xs font-semibold text-[#dddddd]";
const eyebrowClass = "mb-6 inline-block text-[11px] font-bold tracking-[2px] text-[#5cffc8]";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });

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
      <Crosshair />
      <main className="min-h-screen w-full overflow-x-hidden bg-background font-sans text-white">
        <section className="border-b border-[#222222] py-27.5 max-[640px]:py-18.75">
          <div className="mx-auto w-[min(100%-64px,1280px)] max-[640px]:w-[calc(100%-40px)]">
            <span className={eyebrowClass}>GET IN TOUCH</span>
            <h1 className="m-0 text-[clamp(48px,7vw,88px)] font-bold leading-[1.05] tracking-[-5px] max-[640px]:text-[48px] max-[640px]:tracking-[-2.5px]">Let's start a<br /><span className="text-muted">conversation.</span></h1>
            <p className="mt-7 max-w-142.5 text-base leading-[1.8] text-[#999999] max-[640px]:text-sm">Have a question, suggestion, or idea? We'd love to hear from you. Reach out and let's make your learning journey better.</p>
          </div>
        </section>

        <section className="py-25 max-[640px]:py-16.25">
          <div className="mx-auto grid w-[min(100%-64px,1280px)] grid-cols-[0.9fr_1.1fr] items-start gap-22.5 max-[1024px]:gap-8.75 max-[640px]:w-[calc(100%-40px)] max-[640px]:grid-cols-1 max-[640px]:gap-13.75">
            <div>
              <span className={eyebrowClass}>CONTACT INFORMATION</span>
              <h2 className="m-0 text-[clamp(34px,4vw,52px)] leading-[1.15] tracking-[-2px]">We're here to<br /><span className="text-muted">help you grow.</span></h2>
              <p className="mb-9.5 mt-6 max-w-107.5 text-sm leading-[1.8] text-[#999999]">Whether you're facing an issue, exploring LearnLoop, or interested in working together, feel free to reach out.</p>
              <div className="flex flex-col gap-3.5">
                {contactDetails.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div className="group flex items-start gap-4.5 rounded-card border border-[#242424] bg-surface p-5 transition duration-300 hover:-translate-y-0.75 hover:border-[#5cffc8]" key={item.title}>
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-[rgba(92,255,200,0.09)] text-[#5cffc8]"><Icon size={21} /></div>
                      <div>
                        <h3 className="m-0 mb-1.5 text-[15px] font-semibold">{item.title}</h3>
                        <p className="mb-2.5 m-0 text-xs text-[#888888]">{item.description}</p>
                        {item.href ? <a className="inline-flex items-center gap-1.5 text-[13px] text-[#5cffc8] no-underline hover:text-white" href={item.href}>{item.value}<ArrowUpRight size={15} /></a> : <span className="inline-flex text-[13px] text-[#5cffc8]">{item.value}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[20px] border border-border bg-surface p-9.5 max-[1024px]:p-6.5 max-[640px]:p-5.5">
              <span className={eyebrowClass}>SEND A MESSAGE</span>
              <h2 className="m-0 mb-3 text-[29px] tracking-[-1px] max-[640px]:text-2xl">Tell us what's on your mind.</h2>
              <p className="mb-8 text-[13px] leading-[1.7] text-[#888888]">Fill out the form below and we'll be ready to hear from you.</p>
              <form className="flex flex-col gap-5.5" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4.5 max-[1024px]:grid-cols-1">
                  <div className="flex flex-col gap-2.5"><label className={labelClass} htmlFor="contact-name">Your name</label><input className={fieldClass} id="contact-name" type="text" name="name" placeholder="Enter your name" value={formData.name} onChange={handleChange} required /></div>
                  <div className="flex flex-col gap-2.5"><label className={labelClass} htmlFor="contact-email">Email address</label><input className={fieldClass} id="contact-email" type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required /></div>
                </div>
                <div className="flex flex-col gap-2.5"><label className={labelClass} htmlFor="contact-subject">Subject</label><input className={fieldClass} id="contact-subject" type="text" name="subject" placeholder="What is this regarding?" value={formData.subject} onChange={handleChange} required /></div>
                <div className="flex flex-col gap-2.5"><label className={labelClass} htmlFor="contact-message">Your message</label><textarea className={`${fieldClass} min-h-35 resize-y`} id="contact-message" name="message" rows="5" placeholder="Write your message here..." value={formData.message} onChange={handleChange} required /></div>
                <button type="submit" className="flex w-full items-center justify-center gap-3 rounded-button border-0 bg-[#5cffc8] px-5 py-3.75 text-sm font-bold text-background transition hover:-translate-y-0.5 hover:bg-white">Send Message <Send size={17} /></button>
                <p className="-mt-2 m-0 text-[11px] leading-[1.6] text-muted">Your message is currently handled on the frontend. Backend or email integration is required to send it.</p>
              </form>
            </div>
          </div>
        </section>

        <section className="border-t border-[#222222] bg-[#0c0c0c] py-17.5 max-[640px]:py-13.75">
          <div className="mx-auto flex w-[min(100%-64px,1280px)] items-center justify-between gap-7.5 max-[640px]:w-[calc(100%-40px)] max-[640px]:flex-col max-[640px]:items-start">
            <div><span className={eyebrowClass}>KEEP MOVING FORWARD</span><h2 className="m-0 text-[clamp(28px,4vw,44px)] leading-[1.2] tracking-[-1.5px]">Your next opportunity<br />starts with preparation.</h2></div>
            <Link to="/auth" className="inline-flex shrink-0 items-center justify-center gap-3 rounded-button border border-[#5cffc8] px-6 py-3.75 text-[13px] font-semibold text-[#5cffc8] no-underline transition hover:bg-[#5cffc8] hover:text-background">Get Started <ArrowUpRight size={18} /></Link>
          </div>
        </section>
      </main>
    </>
  );
}

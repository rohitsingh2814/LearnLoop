
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  MessageCircle,
  MapPin,
  ArrowUpRight,
  Send,
} from "lucide-react";

import Navbar from "../components/Navbar";
import "./Contact.css";
import Crosshair from "./Crosshair";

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

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Form submission will be connected to the backend later.
    console.log("Contact form data:", formData);
  };

  return (
    <>
      <Navbar />
      <Crosshair/>

      <main className="contact-page">
        {/* HERO */}
        <section className="contact-hero">
          <div className="contact-container">
            <span className="contact-eyebrow">
              GET IN TOUCH
            </span>

            <h1>
              Let's start a
              <br />
              <span>conversation.</span>
            </h1>

            <p className="contact-hero-description">
              Have a question, suggestion, or idea?
              We'd love to hear from you. Reach out and
              let's make your learning journey better.
            </p>
          </div>
        </section>

        {/* CONTACT CONTENT */}
        <section className="contact-content">
          <div className="contact-container contact-grid">

            {/* LEFT SIDE */}
            <div className="contact-info">
              <span className="contact-eyebrow">
                CONTACT INFORMATION
              </span>

              <h2>
                We're here to
                <br />
                <span>help you grow.</span>
              </h2>

              <p className="contact-info-description">
                Whether you're facing an issue, exploring
                LearnLoop, or interested in working together,
                feel free to reach out.
              </p>

              <div className="contact-details-list">
                {contactDetails.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="contact-detail-card" key={item.title}>
                      <div className="contact-detail-icon">
                        <Icon size={21} />
                      </div>

                      <div className="contact-detail-text">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>

                        {item.href ? (
                          <a href={item.href}>
                            {item.value}
                            <ArrowUpRight size={15} />
                          </a>
                        ) : (
                          <span>{item.value}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT SIDE - CONTACT FORM */}
            <div className="contact-form-wrapper">
              <div className="contact-form-heading">
                <span className="contact-eyebrow">
                  SEND A MESSAGE
                </span>

                <h2>Tell us what's on your mind.</h2>

                <p>
                  Fill out the form below and we'll be ready
                  to hear from you.
                </p>
              </div>

              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-form-row">
                  <div className="contact-field">
                    <label htmlFor="contact-name">Your name</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="contact-email">Email address</label>
                    <input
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

                <div className="contact-field">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder="What is this regarding?"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">Your message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="5"
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="contact-submit-btn">
                  Send Message
                  <Send size={17} />
                </button>

                <p className="contact-form-note">
                  Your message is currently handled on the frontend.
                  Backend or email integration is required to send it.
                </p>
              </form>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="contact-bottom">
          <div className="contact-container contact-bottom-inner">
            <div>
              <span className="contact-eyebrow">
                KEEP MOVING FORWARD
              </span>

              <h2>
                Your next opportunity
                <br />
                starts with preparation.
              </h2>
            </div>

            <Link to="/auth" className="contact-cta-btn">
              Get Started
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}

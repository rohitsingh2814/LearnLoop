import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  Flame,
  Globe2,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  Pencil,
  Save,
  Settings,
  ShieldCheck,
  Trophy,
  UserRound,
} from "lucide-react";
import "./Profile.css";
import Crosshair from "../components/Crosshair";

const stats = [
  { label: "Courses completed", value: "0", icon: BookOpen },
  { label: "Learning hours", value: "0", icon: Clock3 },
  { label: "Current streak", value: "0 days", icon: Flame },
  { label: "Total XP", value: "10", icon: Trophy },
];

const skillOptions = [
  "Java",
  "JavaScript",
  "React",
  "SQL",
  "DSA",
  "Python",
  "MongoDB",
  "Perl",
  "C",
  "C++",
  "Redis",
  "GoLang",
];

const defaultGoal = "Get my first developer job";

const getProfileForm = (user) => ({
  name: user.name || "",
  username: user.username || "",
  headline: user.headline || "",
  email: user.email || "",
  location: user.location || "",
  bio: user.bio || "",
  goal: user.goal || defaultGoal,
});

export default function Profile() {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  const [avatarUrl, setAvatarUrl] = useState("");
  const [userCreatedAt, setUserCreatedAt] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const [form, setForm] = useState({
    name: "",
    username: "",
    headline: "",
    email: "",
    location: "",
    bio: "",
    goal: defaultGoal,
  });

  const [skills, setSkills] = useState([]);
  const [originalProfile, setOriginalProfile] = useState(null);

  const avatarInputRef = useRef(null);
  const profileInfoRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/auth/me`,
          {
            withCredentials: true,
          }
        );

        const user = response.data?.user;

        if (!user) {
          throw new Error("User profile was not returned by the server.");
        }

        const userForm = getProfileForm(user);
        const userSkills = Array.isArray(user.skills) ? user.skills : [];
        const userAvatar = user.profilePicture || "";

        setForm(userForm);
        setSkills(userSkills);
        setAvatarUrl(userAvatar);
        setIsVerified(user.isVerified === true);
        setUserCreatedAt(user.createdAt || "");

        setOriginalProfile({
          form: userForm,
          skills: userSkills,
          avatarUrl: userAvatar,
        });
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load your profile. Please sign in again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setSaved(false);
    setSaveError("");
  };

  const toggleSkill = (skill) => {
    if (!editing) return;
    setSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill]
    );
    setSaved(false);
    setSaveError("");
  };

  const saveProfile = async () => {
    const username = form.username.trim();

    if (!username) {
      setSaveError("Username cannot be empty.");
      return;
    }

    if (username.length < 3 || username.length > 30) {
      setSaveError("Username must contain 3 to 30 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setSaveError("Username can only contain letters, numbers and underscores.");
      return;
    }

    if (form.bio.length > 500) {
      setSaveError("About you cannot exceed 500 characters.");
      return;
    }

    if (form.headline.length > 100) {
      setSaveError("Headline cannot exceed 100 characters.");
      return;
    }

    try {
      setSaving(true);
      setSaveError("");
      setSaved(false);

      const profileData = {
        username,
        headline: form.headline.trim(),
        location: form.location.trim(),
        bio: form.bio.trim(),
        goal: form.goal,
        skills,
      };

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/auth/profile`,
        profileData,
        {
          withCredentials: true,
        }
      );

      const updatedUser = response.data?.user;

      if (!updatedUser) {
        throw new Error("Updated profile was not returned by the server.");
      }

      const updatedForm = getProfileForm(updatedUser);
      const updatedSkills = Array.isArray(updatedUser.skills)
        ? updatedUser.skills
        : [];
      const updatedAvatar = updatedUser.profilePicture || "";

      setForm(updatedForm);
      setSkills(updatedSkills);
      setAvatarUrl(updatedAvatar);

      setOriginalProfile({
        form: updatedForm,
        skills: updatedSkills,
        avatarUrl: updatedAvatar,
      });

      setEditing(false);
      setSaved(true);
    } catch (err) {
      console.error("Profile update error:", err);
      setSaveError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    if (originalProfile) {
      setForm({ ...originalProfile.form });
      setSkills([...originalProfile.skills]);
      setAvatarUrl(originalProfile.avatarUrl);
    }
    setEditing(false);
    setSaved(false);
    setSaveError("");
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSaveError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setSaveError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarUrl((previousUrl) => {
      if (previousUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previousUrl);
      }
      return previewUrl;
    });

    setSaved(false);
    setSaveError("");
    event.target.value = "";
  };

  if (loading) {
    return (
      <div className="profile-state-page">
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-state-page">
        <p>{error}</p>
        <Link to="/" className="profile-return-link">
          Return to dashboard
        </Link>
      </div>
    );
  }

  return (


    <div className="profile-page">

      <Crosshair/>
      {/* Top sticky header */}
      <header className="profile-header">
        <div className="profile-header-inner">
          <Link to="/" className="profile-back-link">
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="profile-header-actions">
            <button
              type="button"
              className="profile-icon-btn"
              aria-label="Notifications"
            >
              <Bell size={16} />
              <span className="profile-badge-dot" />
            </button>

            <button
              type="button"
              className="profile-icon-btn"
              aria-label="Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content body */}
      <main className="profile-main">
        {/* Page title row */}
        <div className="profile-title-row">
          <div>
            <span className="profile-eyebrow">ACCOUNT</span>
            <h1>My profile</h1>
            <p className="profile-subtitle">
              Manage your personal credentials, competencies, and learning goals.
            </p>
          </div>

          <div className="profile-action-buttons">
            {editing && (
              <button
                type="button"
                disabled={saving}
                onClick={cancelEditing}
                className="profile-btn-cancel"
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (editing) {
                  saveProfile();
                } else {
                  setEditing(true);
                  setSaved(false);
                  setSaveError("");
                }
              }}
              className="profile-btn-primary"
            >
              {editing ? <Save size={15} /> : <Pencil size={15} />}
              {editing ? (saving ? "Saving..." : "Save changes") : "Edit profile"}
            </button>
          </div>
        </div>

        {/* Success message */}
        {saved && (
          <div className="profile-alert-success">
            <Check size={16} />
            Your profile has been updated successfully.
          </div>
        )}

        {/* Error message */}
        {saveError && (
          <div role="alert" className="profile-alert-error">
            {saveError}
          </div>
        )}

        {/* Hero Identity Card */}
        <section className="profile-card">
          <div className="profile-cover-banner" />

          <div className="profile-card-content">
            <div className="profile-avatar-row">
              <div className="profile-avatar-wrap">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${form.name}'s profile`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarUrl("")}
                    className="profile-avatar-img"
                  />
                ) : (
                  <span className="profile-avatar-fallback">
                    {form.name
                      ? form.name
                          .split(" ")
                          .filter(Boolean)
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()
                      : "U"}
                  </span>
                )}

                {editing && (
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="profile-camera-btn"
                    aria-label="Change profile photo"
                  >
                    <Camera size={14} />
                  </button>
                )}

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  style={{ display: "none" }}
                />
              </div>  

              <div className="profile-completion-badge">
                <ShieldCheck size={14} />
                Profile 80% complete
              </div>
            </div>

            <div className="profile-meta-block">
              <h2 className="profile-name">{form.name || "LearnLoop Student"}</h2>

              {isVerified && (
                <span className="profile-verified-badge">
                  <ShieldCheck size={13} />
                  Verified
                </span>
              )}

              <p className="profile-username">@{form.username || "username"}</p>

              {form.headline && (
                <p className="profile-headline">{form.headline}</p>
              )}

              <div className="profile-tags-row">
                {form.location && (
                  <span className="profile-tag-item">
                    <MapPin size={13} />
                    {form.location}
                  </span>
                )}

                <span className="profile-tag-item">
                  <GraduationCap size={13} />
                  Member since{" "}
                  {userCreatedAt
                    ? new Date(userCreatedAt).toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })
                    : "Recently"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Key Metrics / Stats */}
        <section className="profile-stats-grid">
          {stats.map((stat) => (
            <div key={stat.label} className="profile-stat-box">
              <stat.icon size={18} className="profile-stat-icon" />
              <p className="profile-stat-val">{stat.value}</p>
              <p className="profile-stat-lbl">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* 2-Column Content: Personal Info & Preferences */}
        <div className="profile-columns-layout">
          {/* Left: Personal Information */}
          <section ref={profileInfoRef} className="profile-panel">
            <div className="profile-panel-header">
              <div>
                <h2 className="profile-panel-title">Personal information</h2>
                <p className="profile-panel-sub">Keep your profile details up-to-date.</p>
              </div>
              <UserRound size={18} style={{ color: "#666666" }} />
            </div>

            <div className="profile-fields-grid">
              <Field
                label="Full name"
                value={form.name}
                editing={false}
                onChange={() => {}}
              />

              <Field
                label="Username"
                value={form.username}
                editing={editing}
                onChange={(value) => updateField("username", value)}
              />

              <Field
                label="Email address"
                value={form.email}
                editing={false}
                onChange={() => {}}
                icon={Mail}
              />

              <Field
                label="Location"
                value={form.location}
                editing={editing}
                onChange={(value) => updateField("location", value)}
                icon={MapPin}
              />

              <div style={{ gridColumn: "1 / -1" }}>
                <Field
                  label="Professional headline"
                  value={form.headline}
                  editing={editing}
                  onChange={(value) => updateField("headline", value)}
                />
              </div>
            </div>

            <div className="profile-bio-wrap">
              <label className="profile-field-label">About you</label>
              {editing ? (
                <>
                  <textarea
                    value={form.bio}
                    maxLength={500}
                    placeholder="Tell us about your background, projects, or ambitions..."
                    onChange={(e) => updateField("bio", e.target.value)}
                    className="profile-textarea"
                  />
                  <p className="profile-char-count">{form.bio.length}/500 characters</p>
                </>
              ) : (
                <p className="profile-bio-static">
                  {form.bio || "No summary provided yet."}
                </p>
              )}
            </div>
          </section>

          {/* Right: Learning Preferences */}
          <section className="profile-panel">
            <div className="profile-panel-header">
              <div>
                <h2 className="profile-panel-title">Learning preferences</h2>
                <p className="profile-panel-sub">Customise your placement curriculum.</p>
              </div>
            </div>

            <div className="profile-field-group">
              <label className="profile-field-label">Current primary goal</label>
              <div className="profile-select-wrap">
                <select
                  value={form.goal}
                  onChange={(e) => updateField("goal", e.target.value)}
                  disabled={!editing}
                  className="profile-select"
                >
                  <option>Become a full-stack developer</option>
                  <option>Get my first developer job</option>
                  <option>Build better side projects</option>
                  <option>Prepare for technical interviews</option>
                </select>
                <ChevronDown size={15} className="profile-select-chevron" />
              </div>
            </div>

            <div className="profile-field-group" style={{ marginTop: "24px" }}>
              <label className="profile-field-label">Competencies & Skills</label>
              <div className="profile-skills-cloud">
                {skillOptions.map((skill) => {
                  const isSelected = skills.includes(skill);
                  return (
                    <button
                      type="button"
                      key={skill}
                      disabled={!editing}
                      onClick={() => toggleSkill(skill)}
                      className={`profile-skill-chip ${isSelected ? "selected" : ""} ${
                        editing ? "interactive" : ""
                      }`}
                    >
                      {isSelected && <Check size={12} />}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Social / External links */}
            <div className="profile-socials-block">
              <p className="profile-field-label">Connected Profiles</p>
              <div className="profile-socials-row">
                {[Code2, Link2, Globe2].map((Icon, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled
                    title="External linking coming soon"
                    className="profile-social-btn"
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Callout banner */}
        <section className="profile-bottom-card">
          <div className="profile-bottom-content">
            <div className="profile-bottom-icon">
              <Code2 size={20} />
            </div>
            <div>
              <p className="profile-bottom-title">Keep your profile updated</p>
              <p className="profile-bottom-desc">
                An accurate skill profile directly improves diagnostic assessments and AI role matching.
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setSaved(false);
                setSaveError("");
                profileInfoRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }}
              className="profile-bottom-action"
            >
              Update details
            </button>
          )}
        </section>
      </main>
    </div>
  );
}

function Field({ label, value, editing, onChange, icon: Icon }) {
  const fieldId = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="profile-field-group">
      <label htmlFor={fieldId} className="profile-field-label">
        {label}
      </label>

      <div className="profile-input-wrap">
        {Icon && <Icon size={14} className="profile-input-icon" />}

        <input
          id={fieldId}
          name={fieldId}
          type="text"
          value={value}
          readOnly={!editing}
          onChange={(e) => onChange(e.target.value)}
          className={`profile-input ${Icon ? "with-icon" : ""} ${
            !editing ? "readonly" : ""
          }`}
        />
      </div>
    </div>
  );
}

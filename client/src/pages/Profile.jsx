import { useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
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
import { setUserData } from "../store/authSlice";
import Footer from "../components/Footer";

const labelClass = "block text-[11.5px] font-semibold text-zinc-600 mb-[7px]";
const iconBtnClass =
  "relative inline-flex items-center justify-center w-9 h-9 rounded-[9px] bg-white border border-zinc-200 text-zinc-500 cursor-pointer transition-colors hover:bg-zinc-100 hover:border-zinc-300 hover:text-zinc-950";
const panelClass =
  "bg-white border border-zinc-200 rounded-[16px] p-[26px] shadow-2xs";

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
  name: user?.name || "",
  username: user?.username || "",
  headline: user?.headline || "",
  email: user?.email || "",
  location: user?.location || "",
  bio: user?.bio || "",
  goal: user?.goal || defaultGoal,
});

export default function Profile() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);

  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [draftAvatarUrl, setDraftAvatarUrl] = useState("");
  const [draftForm, setDraftForm] = useState(null);
  const [draftSkills, setDraftSkills] = useState(null);
  const [avatarFailedUrl, setAvatarFailedUrl] = useState("");

  const avatarInputRef = useRef(null);
  const profileInfoRef = useRef(null);

  const form = editing && draftForm ? draftForm : getProfileForm(userData);
  const skills =
    editing && draftSkills
      ? draftSkills
      : Array.isArray(userData?.skills)
        ? userData.skills
        : [];
  const rawAvatarUrl = editing
    ? draftAvatarUrl
    : userData?.profilePicture || "";
  const avatarUrl = rawAvatarUrl === avatarFailedUrl ? "" : rawAvatarUrl;

  const userCreatedAt = userData?.createdAt || "";
  const isVerified = userData?.isVerified === true;

  const stats = [
    {
      label: "Lessons completed",
      value: String(userData?.completedLessons?.length ?? 0),
      icon: BookOpen,
    },
    {
      label: "Learning hours",
      value: `${Number(((userData?.studyMinutes || 0) / 60).toFixed(1))}`,
      icon: Clock3,
    },
    {
      label: "Current streak",
      value: `${userData?.streak ?? 0} days`,
      icon: Flame,
    },
    {
      label: "Total XP",
      value: String(userData?.xp ?? 10),
      icon: Trophy,
    },
  ];

  const startEditing = () => {
    setDraftForm(getProfileForm(userData));
    setDraftSkills(Array.isArray(userData?.skills) ? [...userData.skills] : []);
    setDraftAvatarUrl(userData?.profilePicture || "");
    setEditing(true);
    setSaved(false);
    setSaveError("");
  };

  const updateField = (field, value) => {
    setDraftForm((current) => ({
      ...(current || getProfileForm(userData)),
      [field]: value,
    }));
    setSaved(false);
    setSaveError("");
  };

  const toggleSkill = (skill) => {
    if (!editing) return;
    setDraftSkills((current) => {
      const base = current || (Array.isArray(userData?.skills) ? userData.skills : []);
      return base.includes(skill)
        ? base.filter((item) => item !== skill)
        : [...base, skill];
    });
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
      setSaveError(
        "Username can only contain letters, numbers and underscores."
      );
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

      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await axios.put(
        `${apiUrl}/api/auth/profile`,
        profileData,
        { withCredentials: true }
      );

      const updatedUser = response.data?.user;

      if (!updatedUser) {
        throw new Error("Updated profile was not returned by the server.");
      }

      dispatch(setUserData(updatedUser));
      setDraftForm(null);
      setDraftSkills(null);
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
    setDraftForm(null);
    setDraftSkills(null);
    setDraftAvatarUrl("");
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
    setDraftAvatarUrl((previousUrl) => {
      if (previousUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previousUrl);
      }
      return previewUrl;
    });
    setAvatarFailedUrl("");

    setSaved(false);
    setSaveError("");
    event.target.value = "";
  };

  return (
    <div className="min-h-screen bg-amber-100/40 text-zinc-950 font-sans">
      {/* Top sticky header */}
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-[12px] border-b border-zinc-200">
        <div className="max-w-[1200px] h-[60px] mx-auto px-6 max-[640px]:px-4 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-zinc-500 text-[13.5px] font-medium no-underline transition-colors hover:text-zinc-950"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className={iconBtnClass}
              aria-label="Notifications"
            >
              <Bell size={16} />
              <span className="absolute top-2 right-2 w-[6px] h-[6px] rounded-full bg-zinc-950" />
            </button>

            <button
              type="button"
              className={iconBtnClass}
              aria-label="Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content body */}
      <main className="max-w-[1200px] mx-auto pt-10 px-6 pb-20 max-[640px]:pt-6 max-[640px]:px-4 max-[640px]:pb-16 flex flex-col gap-6">
        {/* Page title row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="flex items-end justify-between gap-5 flex-wrap"
        >
          <div>
            <span className="block text-[10px] font-bold tracking-[0.18em] uppercase text-zinc-400 mb-[6px]">
              ACCOUNT
            </span>
            <h1 className="text-[clamp(28px,3.2vw,38px)] font-semibold tracking-[-0.04em] leading-[1.1] text-zinc-950 m-0">
              My profile
            </h1>
            <p className="text-[13.5px] text-zinc-500 mt-[6px]">
              Manage your personal credentials, competencies, and learning
              goals.
            </p>
          </div>

          <div className="flex items-center gap-[10px]">
            {editing && (
              <button
                type="button"
                disabled={saving}
                onClick={cancelEditing}
                className="h-[38px] px-4 rounded-[9px] bg-white border border-zinc-200 text-zinc-600 text-[13px] font-medium cursor-pointer transition-colors hover:bg-zinc-100 hover:border-zinc-300 hover:text-zinc-950"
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
                  startEditing();
                }
              }}
              className="h-[38px] px-[18px] rounded-[9px] bg-zinc-950 border border-zinc-950 text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editing ? <Save size={15} /> : <Pencil size={15} />}
              {editing ? (saving ? "Saving..." : "Save changes") : "Edit profile"}
            </button>
          </div>
        </motion.div>

        {/* Success message */}
        {saved && (
          <div className="flex items-center gap-[10px] py-3 px-[18px] bg-emerald-50 border border-emerald-200 rounded-[10px] text-emerald-900 text-[13px]">
            <Check size={16} />
            Your profile has been updated successfully.
          </div>
        )}

        {/* Error message */}
        {saveError && (
          <div
            role="alert"
            className="flex items-center gap-[10px] py-3 px-[18px] bg-red-50 border border-red-200 rounded-[10px] text-red-700 text-[13px]"
          >
            {saveError}
          </div>
        )}

        {/* Hero Identity Card */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.04, ease: "easeOut" }}
          className="bg-white border border-zinc-200 rounded-[16px] overflow-hidden shadow-2xs"
        >
          <div className="h-[140px] max-[640px]:h-[100px] bg-linear-135 from-zinc-100 to-zinc-200/70 border-b border-zinc-200" />

          <div className="px-7 pb-7 max-[640px]:px-4 max-[640px]:pb-5">
            <div className="-mt-[46px] flex items-end justify-between gap-4 flex-wrap">
              <div className="relative w-[100px] h-[100px] max-[640px]:w-20 max-[640px]:h-20 max-[640px]:-mt-9 rounded-[20px] max-[640px]:rounded-[16px] bg-zinc-900 border-4 border-white flex items-center justify-center overflow-hidden shadow-md">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${form.name}'s profile`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailedUrl(avatarUrl)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white text-[32px] max-[640px]:text-[26px] font-bold tracking-[-0.03em]">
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
                    className="absolute bottom-1 right-1 w-7 h-7 rounded-[8px] bg-white border border-zinc-200 text-zinc-900 flex items-center justify-center cursor-pointer shadow-xs transition-colors hover:bg-zinc-100"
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
                  className="hidden"
                />
              </div>

              <div className="inline-flex items-center gap-[6px] py-[6px] px-[14px] rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-[11.5px] font-medium">
                <ShieldCheck size={14} />
                Profile 80% complete
              </div>
            </div>

            <div className="mt-[18px]">
              <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-zinc-950 m-0">
                {form.name || "LearnLoop Student"}
              </h2>

              {isVerified && (
                <span className="inline-flex items-center gap-[5px] mt-[6px] text-[11.5px] text-zinc-700 bg-zinc-100 py-[3px] px-2 rounded-[6px] border border-zinc-200">
                  <ShieldCheck size={13} />
                  Verified
                </span>
              )}

              <p className="text-[13.5px] text-zinc-500 mt-1">
                @{form.username || "username"}
              </p>

              {form.headline && (
                <p className="max-w-[640px] text-[13.5px] leading-[1.6] text-zinc-600 mt-3">
                  {form.headline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-4 text-[12.5px] text-zinc-500">
                {form.location && (
                  <span className="inline-flex items-center gap-[6px]">
                    <MapPin size={13} />
                    {form.location}
                  </span>
                )}

                <span className="inline-flex items-center gap-[6px]">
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
        </motion.section>

        {/* Key Metrics / Stats */}
        <section className="grid grid-cols-4 max-[960px]:grid-cols-2 gap-[14px]">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-zinc-200 rounded-[14px] p-5 shadow-2xs transition-colors hover:border-zinc-300"
            >
              <stat.icon size={18} className="text-zinc-400 mb-4" />
              <p className="text-[22px] font-bold text-zinc-950 tracking-[-0.03em] m-0">
                {stat.value}
              </p>
              <p className="text-[12px] text-zinc-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* 2-Column Content: Personal Info & Preferences */}
        <div className="grid grid-cols-[1.35fr_0.95fr] max-[960px]:grid-cols-1 gap-5 items-start">
          {/* Left: Personal Information */}
          <section ref={profileInfoRef} className={panelClass}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-zinc-950 m-0">
                  Personal information
                </h2>
                <p className="text-[12px] text-zinc-500 mt-[3px]">
                  Keep your profile details up-to-date.
                </p>
              </div>
              <UserRound size={18} className="text-zinc-400" />
            </div>

            <div className="grid grid-cols-2 max-[640px]:grid-cols-1 gap-4">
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

              <div className="col-span-full">
                <Field
                  label="Professional headline"
                  value={form.headline}
                  editing={editing}
                  onChange={(value) => updateField("headline", value)}
                />
              </div>
            </div>

            <div className="mt-[18px]">
              <label className={labelClass}>About you</label>
              {editing ? (
                <>
                  <textarea
                    value={form.bio}
                    maxLength={500}
                    placeholder="Tell us about your background, projects, or ambitions..."
                    onChange={(e) => updateField("bio", e.target.value)}
                    className="w-full min-h-[100px] bg-white border border-zinc-200 rounded-[9px] py-3 px-[14px] text-[13px] leading-[1.6] text-zinc-950 resize-y outline-none transition-colors focus:border-zinc-950"
                  />
                  <p className="text-[11px] text-zinc-400 text-right mt-[5px]">
                    {form.bio.length}/500 characters
                  </p>
                </>
              ) : (
                <p className="min-h-[56px] py-3 px-[14px] bg-zinc-50 border border-zinc-200 rounded-[9px] text-[13px] leading-[1.6] text-zinc-600 m-0">
                  {form.bio || "No summary provided yet."}
                </p>
              )}
            </div>
          </section>

          {/* Right: Learning Preferences */}
          <section className={panelClass}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-zinc-950 m-0">
                  Learning preferences
                </h2>
                <p className="text-[12px] text-zinc-500 mt-[3px]">
                  Customise your placement curriculum.
                </p>
              </div>
            </div>

            <div className="flex flex-col">
              <label className={labelClass}>Current primary goal</label>
              <div className="relative flex items-center mt-2">
                <select
                  value={form.goal}
                  onChange={(e) => updateField("goal", e.target.value)}
                  disabled={!editing}
                  className="w-full h-10 bg-white border border-zinc-200 rounded-[9px] pl-[14px] pr-9 text-[13px] text-zinc-950 appearance-none outline-none cursor-pointer transition-colors focus:border-zinc-950 disabled:text-zinc-600 disabled:bg-zinc-50 disabled:border-zinc-200 disabled:cursor-default disabled:opacity-100"
                >
                  <option>Become a full-stack developer</option>
                  <option>Get my first developer job</option>
                  <option>Build better side projects</option>
                  <option>Prepare for technical interviews</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 text-zinc-400 pointer-events-none"
                />
              </div>
            </div>

            <div className="flex flex-col mt-6">
              <label className={labelClass}>Competencies & Skills</label>
              <div className="flex flex-wrap gap-2 mt-[10px]">
                {skillOptions.map((skill) => {
                  const isSelected = skills.includes(skill);
                  return (
                    <button
                      type="button"
                      key={skill}
                      disabled={!editing}
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex items-center gap-[6px] py-[6px] px-3 rounded-[8px] text-[12px] border transition-colors ${
                        isSelected
                          ? "bg-zinc-950 text-white border-zinc-950 font-semibold"
                          : "bg-zinc-50 text-zinc-600 border-zinc-200 font-medium"
                      } ${
                        editing
                          ? isSelected
                            ? "cursor-pointer"
                            : "cursor-pointer hover:border-zinc-400 hover:text-zinc-950"
                          : "cursor-default disabled:opacity-100"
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
            <div className="mt-[26px] pt-5 border-t border-zinc-100">
              <p className={labelClass}>Connected Profiles</p>
              <div className="flex gap-[10px] mt-[10px]">
                {[Code2, Link2, Globe2].map((Icon, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled
                    title="External linking coming soon"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-[9px] bg-zinc-50 border border-zinc-200 text-zinc-400 cursor-not-allowed opacity-70"
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Callout banner */}
        <section className="flex items-center justify-between gap-5 flex-wrap bg-white border border-zinc-200 rounded-[16px] py-[22px] px-7 shadow-2xs">
          <div className="flex items-center gap-[14px]">
            <div className="w-10 h-10 rounded-[10px] bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-900">
              <Code2 size={20} />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold text-zinc-950 m-0">
                Keep your profile updated
              </p>
              <p className="text-[12px] text-zinc-500 mt-[2px]">
                An accurate skill profile directly improves diagnostic
                assessments and AI role matching.
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => {
                startEditing();
                profileInfoRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }}
              className="bg-transparent border-none text-zinc-950 text-[13px] font-semibold cursor-pointer p-0 underline underline-offset-4 transition-colors hover:text-zinc-600"
            >
              Update details
            </button>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Field({ label, value, editing, onChange, icon: Icon }) {
  const fieldId = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col">
      <label htmlFor={fieldId} className={labelClass}>
        {label}
      </label>

      <div className="relative flex items-center">
        {Icon && (
          <Icon
            size={14}
            className="absolute left-3 text-zinc-400 pointer-events-none"
          />
        )}

        <input
          id={fieldId}
          name={fieldId}
          type="text"
          value={value}
          readOnly={!editing}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full h-10 border rounded-[9px] px-[14px] text-[13px] outline-none transition-colors ${
            Icon ? "pl-9" : ""
          } ${
            editing
              ? "bg-white border-zinc-200 text-zinc-950 focus:border-zinc-950"
              : "text-zinc-600 bg-zinc-50 border-zinc-200 cursor-default"
          }`}
        />
      </div>
    </div>
  );
}

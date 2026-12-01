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
import Crosshair from "../components/Crosshair";

const labelClass = "block text-[11.5px] font-semibold text-[#777777] mb-[7px]";
const iconBtnClass =
  "relative inline-flex items-center justify-center w-9 h-9 rounded-[9px] bg-transparent border border-[#222222] text-[#888888] cursor-pointer transition-all duration-200 ease-in-out hover:bg-[#141414] hover:border-[#383838] hover:text-white";
const panelClass = "bg-[#101010] border border-[#202020] rounded-[16px] p-[26px]";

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
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#080808] text-[#888888] text-[14px] p-6 text-center">
        <p className="text-[#888888]">Loading your profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#080808] text-[#888888] text-[14px] p-6 text-center">
        <p className="text-[#888888]">{error}</p>
        <Link
          to="/"
          className="text-white underline underline-offset-4 text-[13px]"
        >
          Return to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans">
      <Crosshair />
      {/* Top sticky header */}
      <header className="sticky top-0 z-50 bg-[rgba(8,8,8,0.85)] backdrop-blur-[12px] border-b border-[#1e1e1e]">
        <div className="max-w-[1200px] h-[60px] mx-auto px-6 max-[640px]:px-4 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-[#777777] text-[13.5px] font-medium no-underline transition-colors duration-200 ease-in-out hover:text-white"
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
              <span className="absolute top-2 right-2 w-[6px] h-[6px] rounded-full bg-white" />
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
        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div>
            <span className="block text-[10px] font-bold tracking-[0.18em] uppercase text-[#555555] mb-[6px]">
              ACCOUNT
            </span>
            <h1 className="text-[clamp(28px,3.2vw,38px)] font-semibold tracking-[-0.04em] leading-[1.1] text-white m-0">
              My profile
            </h1>
            <p className="text-[13.5px] text-[#777777] mt-[6px]">
              Manage your personal credentials, competencies, and learning goals.
            </p>
          </div>

          <div className="flex items-center gap-[10px]">
            {editing && (
              <button
                type="button"
                disabled={saving}
                onClick={cancelEditing}
                className="h-[38px] px-4 rounded-[9px] bg-transparent border border-[#292929] text-[#888888] text-[13px] font-medium cursor-pointer transition-all duration-200 ease-in-out hover:bg-[#141414] hover:border-[#444444] hover:text-white"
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
              className="h-[38px] px-[18px] rounded-[9px] bg-white border border-white text-[#080808] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-all duration-200 ease-in-out hover:bg-[#e2e2e2] hover:border-[#e2e2e2] hover:-translate-y-px disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {editing ? <Save size={15} /> : <Pencil size={15} />}
              {editing ? (saving ? "Saving..." : "Save changes") : "Edit profile"}
            </button>
          </div>
        </div>

        {/* Success message */}
        {saved && (
          <div className="flex items-center gap-[10px] py-3 px-[18px] bg-[#111111] border border-[#333333] rounded-[10px] text-white text-[13px]">
            <Check size={16} />
            Your profile has been updated successfully.
          </div>
        )}

        {/* Error message */}
        {saveError && (
          <div
            role="alert"
            className="flex items-center gap-[10px] py-3 px-[18px] bg-[#151010] border border-[#3a2222] rounded-[10px] text-[#e58787] text-[13px]"
          >
            {saveError}
          </div>
        )}

        {/* Hero Identity Card */}
        <section className="bg-[#101010] border border-[#222222] rounded-[16px] overflow-hidden">
          <div className="h-[140px] max-[640px]:h-[100px] bg-linear-135 from-[#1b1b1b] to-[#0d0d0d] border-b border-[#1a1a1a]" />

          <div className="px-7 pb-7 max-[640px]:px-4 max-[640px]:pb-5">
            <div className="-mt-[46px] flex items-end justify-between gap-4 flex-wrap">
              <div className="relative w-[100px] h-[100px] max-[640px]:w-20 max-[640px]:h-20 max-[640px]:-mt-9 rounded-[20px] max-[640px]:rounded-[16px] bg-[#181818] border-4 border-[#101010] flex items-center justify-center overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${form.name}'s profile`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarUrl("")}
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
                    className="absolute bottom-1 right-1 w-7 h-7 rounded-[8px] bg-[#252525] border border-[#3d3d3d] text-white flex items-center justify-center cursor-pointer transition-colors duration-200 ease-in-out hover:bg-[#333333]"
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

              <div className="inline-flex items-center gap-[6px] py-[6px] px-[14px] rounded-full bg-[#181818] border border-[#292929] text-[#bbbbbb] text-[11.5px] font-medium">
                <ShieldCheck size={14} />
                Profile 80% complete
              </div>
            </div>

            <div className="mt-[18px]">
              <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-white m-0">
                {form.name || "LearnLoop Student"}
              </h2>

              {isVerified && (
                <span className="inline-flex items-center gap-[5px] mt-[6px] text-[11.5px] text-[#cccccc] bg-[#171717] py-[3px] px-2 rounded-[6px] border border-[#2a2a2a]">
                  <ShieldCheck size={13} />
                  Verified
                </span>
              )}

              <p className="text-[13.5px] text-[#666666] mt-1">
                @{form.username || "username"}
              </p>

              {form.headline && (
                <p className="max-w-[640px] text-[13.5px] leading-[1.6] text-[#999999] mt-3">
                  {form.headline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-4 text-[12.5px] text-[#666666]">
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
        </section>

        {/* Key Metrics / Stats */}
        <section className="grid grid-cols-4 max-[960px]:grid-cols-2 gap-[14px]">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-[#101010] border border-[#202020] rounded-[14px] p-5 transition-colors duration-200 ease-in-out hover:border-[#303030]"
            >
              <stat.icon size={18} className="text-[#666666] mb-4" />
              <p className="text-[22px] font-bold text-white tracking-[-0.03em] m-0">
                {stat.value}
              </p>
              <p className="text-[12px] text-[#666666] mt-1">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* 2-Column Content: Personal Info & Preferences */}
        <div className="grid grid-cols-[1.35fr_0.95fr] max-[960px]:grid-cols-1 gap-5 items-start">
          {/* Left: Personal Information */}
          <section ref={profileInfoRef} className={panelClass}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-white m-0">
                  Personal information
                </h2>
                <p className="text-[12px] text-[#666666] mt-[3px]">
                  Keep your profile details up-to-date.
                </p>
              </div>
              <UserRound size={18} className="text-[#666666]" />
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
                    className="w-full min-h-[100px] bg-[#141414] border border-[#262626] rounded-[9px] py-3 px-[14px] text-[13px] leading-[1.6] text-white resize-y outline-none transition-colors duration-200 ease-in-out focus:border-[#555555] focus:bg-[#171717]"
                  />
                  <p className="text-[11px] text-[#444444] text-right mt-[5px]">
                    {form.bio.length}/500 characters
                  </p>
                </>
              ) : (
                <p className="min-h-[56px] py-3 px-[14px] bg-[#121212] border border-[#1f1f1f] rounded-[9px] text-[13px] leading-[1.6] text-[#777777] m-0">
                  {form.bio || "No summary provided yet."}
                </p>
              )}
            </div>
          </section>

          {/* Right: Learning Preferences */}
          <section className={panelClass}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-white m-0">
                  Learning preferences
                </h2>
                <p className="text-[12px] text-[#666666] mt-[3px]">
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
                  className="w-full h-10 bg-[#141414] border border-[#262626] rounded-[9px] pl-[14px] pr-9 text-[13px] text-white appearance-none outline-none cursor-pointer transition-all duration-200 ease-in-out focus:border-[#555555] disabled:text-[#888888] disabled:bg-[#121212] disabled:border-[#1f1f1f] disabled:cursor-default disabled:opacity-100"
                >
                  <option>Become a full-stack developer</option>
                  <option>Get my first developer job</option>
                  <option>Build better side projects</option>
                  <option>Prepare for technical interviews</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 text-[#666666] pointer-events-none"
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
                      className={`inline-flex items-center gap-[6px] py-[6px] px-3 rounded-[8px] text-[12px] border transition-all duration-200 ease-in-out ${
                        isSelected
                          ? "bg-white text-[#080808] border-white font-semibold"
                          : "bg-[#141414] text-[#777777] border-[#242424] font-medium"
                      } ${
                        editing
                          ? isSelected
                            ? "cursor-pointer"
                            : "cursor-pointer hover:border-[#444444] hover:text-white"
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
            <div className="mt-[26px] pt-5 border-t border-[#1a1a1a]">
              <p className={labelClass}>Connected Profiles</p>
              <div className="flex gap-[10px] mt-[10px]">
                {[Code2, Link2, Globe2].map((Icon, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled
                    title="External linking coming soon"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-[9px] bg-[#141414] border border-[#222222] text-[#555555] cursor-not-allowed opacity-60"
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Callout banner */}
        <section className="flex items-center justify-between gap-5 flex-wrap bg-[#101010] border border-[#222222] rounded-[16px] py-[22px] px-7">
          <div className="flex items-center gap-[14px]">
            <div className="w-10 h-10 rounded-[10px] bg-[#181818] border border-[#262626] flex items-center justify-center text-white">
              <Code2 size={20} />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold text-white m-0">
                Keep your profile updated
              </p>
              <p className="text-[12px] text-[#666666] mt-[2px]">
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
              className="bg-transparent border-none text-white text-[13px] font-semibold cursor-pointer p-0 underline underline-offset-4 transition-colors duration-200 ease-in-out hover:text-[#cccccc]"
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
    <div className="flex flex-col">
      <label htmlFor={fieldId} className={labelClass}>
        {label}
      </label>

      <div className="relative flex items-center">
        {Icon && (
          <Icon
            size={14}
            className="absolute left-3 text-[#555555] pointer-events-none"
          />
        )}

        <input
          id={fieldId}
          name={fieldId}
          type="text"
          value={value}
          readOnly={!editing}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full h-10 border rounded-[9px] px-[14px] text-[13px] outline-none transition-all duration-200 ease-in-out ${
            Icon ? "pl-9" : ""
          } ${
            editing
              ? "bg-[#141414] border-[#262626] text-white focus:border-[#555555] focus:bg-[#171717]"
              : "text-[#888888] bg-[#121212] border-[#1f1f1f] cursor-default"
          }`}
        />
      </div>
    </div>
  );
}

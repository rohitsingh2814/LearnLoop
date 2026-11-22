
import { useEffect, useRef, useState } from "react";
import axios from "axios";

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

import { Link } from "react-router-dom";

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
  // State declarations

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

  // Fetch profile from backend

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

        const user = response.data.user;

        if (!user) {
          throw new Error("User profile was not returned by the server.");
        }

        const userForm = getProfileForm(user);
        const userSkills = Array.isArray(user.skills)
          ? user.skills
          : [];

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

  // Update individual profile fields

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
    setSaveError("");
  };

  // Add or remove skills

  const toggleSkill = (skill) => {
    setSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill]
    );

    setSaved(false);
    setSaveError("");
  };

  // Validate and save profile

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

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/auth/profile`,
        profileData,
        {
          withCredentials: true,
        }
      );

      const updatedUser = response.data.user;

      if (!updatedUser) {
        throw new Error(
          "Updated profile was not returned by the server."
        );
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

  // Cancel editing and restore original values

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

  // Profile image preview only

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

  // Loading screen

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark text-white">
        Loading your profile...
      </div>
    );
  }

  // Error screen

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-dark px-5 text-white">
        <p className="text-center">{error}</p>

        <Link
          to="/"
          className="text-white underline"
        >
          Return to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark text-white">

      {/* Header */}

      <header className="sticky top-0 z-50 border-b border-white/9 bg-dark/85 backdrop-blur-xl">
        <div className="mx-auto flex h-19 max-w-295 items-center justify-between px-5 md:px-8">

          <Link
            to="/"
            className="flex items-center gap-3 text-sm text-[#9DA3AD] transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to dashboard
          </Link>

          <div className="flex items-center gap-3">

            <button
              type="button"
              className="relative rounded-xl border border-white/10 p-2.5 text-[#9DA3AD] hover:bg-white/5"
              aria-label="Notifications"
            >
              <Bell size={19} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-white" />
            </button>

            <button
              type="button"
              className="rounded-xl border border-white/10 p-2.5 text-[#9DA3AD] hover:bg-white/5"
              aria-label="Settings"
            >
              <Settings size={19} />
            </button>

          </div>
        </div>
      </header>

      {/* Main content */}

      <main className="mx-auto max-w-295 space-y-6 px-5 py-8 md:px-8 md:py-10">

        {/* Page heading */}

        <div className="flex flex-wrap items-end justify-between gap-4">

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-[#A7A7A7]">
              Account
            </p>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              My profile
            </h1>

            <p className="mt-2 text-sm text-[#9DA3AD]">
              Tell the LearnLoop community what you’re working toward.
            </p>
          </div>

          <div className="flex items-center gap-3">

            {editing && (
              <button
                type="button"
                disabled={saving}
                onClick={cancelEditing}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-[#B8B8B8] transition hover:border-white/35 hover:text-white disabled:opacity-50"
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
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-dark transition hover:bg-[#D8D8D8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {editing ? (
                <Save size={17} />
              ) : (
                <Pencil size={17} />
              )}

              {editing
                ? saving
                  ? "Saving..."
                  : "Save changes"
                : "Edit profile"}
            </button>

          </div>
        </div>

        {/* Success message */}

        {saved && (
          <div className="flex items-center gap-2 rounded-xl border border-[#4FF0C4]/20 bg-[#4FF0C4]/10 px-4 py-3 text-sm text-[#4FF0C4]">
            <Check size={17} />
            Your profile has been updated.
          </div>
        )}

        {/* Error message */}

        {saveError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            {saveError}
          </div>
        )}

        {/* Profile card */}

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#151515]">

          <div className="h-32 bg-linear-to-r from-[#303030] via-[#171717] to-[#252525] md:h-40" />

          <div className="px-5 pb-6 md:px-8 md:pb-8">

            <div className="-mt-12 flex flex-wrap items-end justify-between gap-5 md:-mt-16">

              {/* Profile picture */}

              <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border-8 border-[#151515] bg-white text-4xl font-bold text-dark shadow-xl md:h-32 md:w-32">

                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${form.name}'s profile`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarUrl("")}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  form.name
                    .split(" ")
                    .filter(Boolean)
                    .map((part) => part[0])
                    .join("")
                )}

                {editing && (
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute bottom-1 right-1 rounded-xl bg-[#303030] p-2 text-white"
                    aria-label="Change profile photo"
                  >
                    <Camera size={16} />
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

              {/* Profile completion */}

              <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-3 py-2 text-xs font-semibold text-white">
                <ShieldCheck size={15} />
                Profile 80% complete
              </div>

            </div>

            {/* User information */}

            <div className="mt-5">

              <h2 className="text-2xl font-bold">
                {form.name}
              </h2>

              {isVerified && (
                <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#4FF0C4]">
                  <ShieldCheck size={14} />
                  Verified email
                </span>
              )}

              <p className="mt-1 text-sm text-[#D0D0D0]">
                @{form.username || "username"}
              </p>

              {form.headline && (
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#9DA3AD]">
                  {form.headline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#9DA3AD]">

                {form.location && (
                  <span className="flex items-center gap-2">
                    <MapPin size={14} />
                    {form.location}
                  </span>
                )}

                <span className="flex items-center gap-2">
                  <GraduationCap size={14} />
                  Learning since{" "}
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

        {/* Learning statistics */}

        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">

          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/9 bg-[#151515] p-4 md:p-5"
            >
              <stat.icon
                size={19}
                className="mb-5 text-white"
              />

              <p className="text-xl font-bold md:text-2xl">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-[#9DA3AD]">
                {stat.label}
              </p>
            </div>
          ))}

        </section>

        {/* Personal information and preferences */}

        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">

          {/* Personal information */}

          <section
            ref={profileInfoRef}
            className="rounded-2xl border border-white/9 bg-[#151515] p-5 md:p-7"
          >

            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-lg font-bold">
                  Personal information
                </h2>

                <p className="mt-1 text-xs text-[#9DA3AD]">
                  Keep your details current.
                </p>
              </div>

              <UserRound size={21} className="text-white" />

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Full name */}

              <Field
                label="Full name"
                value={form.name}
                editing={false}
                onChange={() => {}}
              />

              {/* Username */}

              <Field
                label="Username"
                value={form.username}
                editing={editing}
                onChange={(value) => updateField("username", value)}
              />

              {/* Email */}

              <Field
                label="Email address"
                value={form.email}
                editing={false}
                onChange={() => {}}
                icon={Mail}
              />

              {/* Location */}

              <Field
                label="Location"
                value={form.location}
                editing={editing}
                onChange={(value) => updateField("location", value)}
                icon={MapPin}
              />

              {/* Professional headline */}

              <Field
                label="Professional headline"
                value={form.headline}
                editing={editing}
                onChange={(value) => updateField("headline", value)}
              />

            </div>

            {/* About you */}

            <div className="mt-5">

              <label className="mb-2 block text-xs font-semibold text-[#9DA3AD]">
                About you
              </label>

              {editing ? (
                <>
                  <textarea
                    value={form.bio}
                    maxLength={500}
                    placeholder="Tell us about yourself..."
                    onChange={(event) =>
                      updateField("bio", event.target.value)
                    }
                    className="min-h-24 w-full resize-y rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#4FF0C4]"
                  />

                  <p className="mt-2 text-right text-xs text-[#707783]">
                    {form.bio.length}/500 characters
                  </p>
                </>
              ) : (
                <p className="min-h-12 rounded-xl border border-white/6 bg-[#202020] px-4 py-3 text-sm leading-6 text-[#A4A4A4]">
                  {form.bio || "No information added yet."}
                </p>
              )}

            </div>
          </section>

          {/* Learning preferences */}

          <section className="rounded-2xl border border-white/9 bg-[#151515] p-5 md:p-7">

            <h2 className="text-lg font-bold">
              Learning preferences
            </h2>

            <p className="mt-1 text-xs text-[#9DA3AD]">
              Personalize your learning journey.
            </p>

            {/* Current goal */}

            <label className="mt-6 block text-xs font-semibold text-[#9DA3AD]">
              Current goal
            </label>

            <div className="relative mt-2">

              <select
                value={form.goal}
                onChange={(event) =>
                  updateField("goal", event.target.value)
                }
                disabled={!editing}
                className="w-full appearance-none rounded-xl border border-white/10 bg-[#202020] px-4 py-3 pr-10 text-sm outline-none disabled:opacity-80 focus:border-[#4FF0C4]"
              >
                <option>Become a full-stack developer</option>
                <option>Get my first developer job</option>
                <option>Build better side projects</option>
                <option>Prepare for technical interviews</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-3.5 text-[#9DA3AD]"
              />

            </div>

            {/* Skills */}

            <label className="mt-6 block text-xs font-semibold text-[#9DA3AD]">
              Skills I'm learning
            </label>

            <div className="mt-3 flex flex-wrap gap-2">

              {skillOptions.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  disabled={!editing}
                  onClick={() => toggleSkill(skill)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition disabled:cursor-default ${
                    skills.includes(skill)
                      ? "border-[#4FF0C4]/40 bg-[#4FF0C4]/10 text-[#4FF0C4]"
                      : "border-white/10 text-[#9DA3AD]"
                  } ${
                    editing ? "hover:border-[#4FF0C4]/50" : ""
                  }`}
                >
                  {skills.includes(skill) && (
                    <Check size={13} className="mr-1 inline" />
                  )}

                  {skill}
                </button>
              ))}

            </div>

            {/* Public links */}

            <div className="mt-7 border-t border-white/[0.07] pt-5">

              <p className="mb-3 text-xs font-semibold text-[#9DA3AD]">
                Public links
              </p>

              <div className="flex gap-2">

                {[Code2, Link2, Globe2].map((Icon, index) => (
                  <button
                    type="button"
                    key={index}
                    disabled
                    title="Public links coming soon"
                    className="cursor-not-allowed rounded-xl border border-white/10 p-3 text-[#707783] opacity-60"
                  >
                    <Icon size={17} />
                  </button>
                ))}

              </div>
            </div>

          </section>
        </div>

        {/* Bottom information card */}

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/4 p-5 md:p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-white/10 p-3 text-white">
              <Code2 size={21} />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Keep your profile fresh
              </p>

              <p className="mt-1 text-xs text-[#9DA3AD]">
                A complete profile helps you find the right learning opportunities.
              </p>
            </div>

          </div>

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
            className="text-sm font-semibold text-white hover:underline"
          >
            Add more details
          </button>

        </section>

      </main>
    </div>
  );
}

// Reusable profile field component

function Field({ label, value, editing, onChange, icon: Icon }) {
  const fieldId = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div>

      <label
        htmlFor={fieldId}
        className="mb-2 block text-xs font-semibold text-[#9DA3AD]"
      >
        {label}
      </label>

      <div className="relative">

        {Icon && (
          <Icon
            size={15}
            className="absolute left-3.5 top-3.5 text-[#707783]"
          />
        )}

        <input
          id={fieldId}
          name={fieldId}
          type="text"
          value={value}
          readOnly={!editing}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm outline-none transition focus:border-[#4FF0C4] ${
            Icon ? "pl-10" : ""
          } ${
            !editing
              ? "cursor-default text-[#A4A4A4]"
              : ""
          }`}
        />

      </div>
    </div>
  );
}

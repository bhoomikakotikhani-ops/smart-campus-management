
"use client";

import { useEffect, useState } from "react";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("smart_campus_user");

    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser) as User;
        setUser(parsedUser);
        setName(parsedUser.full_name);
      } catch {
        setMessage("Could not load your profile.");
      }
    }
  }, []);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const cleanName = name.trim();

    if (cleanName.length < 2) {
      setMessage("Name must contain at least 2 characters.");
      return;
    }

    const token = localStorage.getItem("smart_campus_token");

    if (!token || !user) {
      setMessage("Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("https://smart-campus-backend-2foq.onrender.com/users/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ full_name: cleanName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not update your name.");
      }

      localStorage.setItem("smart_campus_user", JSON.stringify(data));
      setUser(data);
      setName(data.full_name);
      setMessage("Your name was updated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="p-8 text-sm text-[#718078]">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-5 md:p-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[2px] text-[#9a8047]">
          Account Settings
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[#173d32]">
          My Profile
        </h1>
        <p className="mt-2 text-sm text-[#718078]">
          View your account details and update your name.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] shadow-sm">
        <div className="flex items-center gap-4 border-b border-[#e5e0d4] p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8eee5] text-2xl font-bold text-[#245744]">
            {user.full_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#20372e]">
              {user.full_name}
            </h2>
            <p className="text-sm capitalize text-[#718078]">{user.role}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#20372e]">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              className="w-full rounded-xl border border-[#dcded3] bg-white px-4 py-3 text-sm text-[#20372e] outline-none transition focus:border-[#245744] focus:ring-2 focus:ring-[#245744]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#20372e]">
              Email Address
            </label>
            <input
              type="email"
              value={user.email}
              readOnly
              className="w-full rounded-xl border border-[#e5e0d4] bg-[#f5f1e8] px-4 py-3 text-sm text-[#718078]"
            />
            <p className="mt-1 text-xs text-[#8a958d]">
              Email address cannot be changed here.
            </p>
          </div>

          {message && (
            <p
              role="status"
              className={`rounded-xl px-4 py-3 text-sm ${
                message.includes("successfully")
                  ? "bg-[#e8f2e9] text-[#245744]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#245744] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194432] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

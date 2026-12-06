
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Notice = {
  id: number;
  title: string;
  content: string;
  created_by: number;
  created_by_name: string;
  created_at: string;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

export default function NoticesPage() {
  const router = useRouter();

  const [notices, setNotices] = useState<Notice[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function loadNotices(token: string) {
    const response = await fetch(`${API_URL}/notices`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Your login session has expired. Please log in again."
          : "Could not load notices."
      );
    }

    const data = await response.json();
    setNotices(data);
  }

  useEffect(() => {
    async function initializePage() {
      const token = localStorage.getItem("smart_campus_token");
      const savedUser = localStorage.getItem("smart_campus_user");

      if (!token || !savedUser) {
        router.replace("/login");
        return;
      }

      try {
        setUser(JSON.parse(savedUser) as User);
        await loadNotices(token);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const token = localStorage.getItem("smart_campus_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/notices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to publish notice.");
      }

      setSuccess("Notice published successfully.");
      setTitle("");
      setContent("");
      await loadNotices(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(noticeId: number) {
    if (!window.confirm("Are you sure you want to delete this notice?")) {
      return;
    }

    const token = localStorage.getItem("smart_campus_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(noticeId);

    try {
      const response = await fetch(`${API_URL}/notices/${noticeId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to delete notice.");
      }

      setSuccess("Notice deleted successfully.");
      await loadNotices(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading notices...</p>
      </main>
    );
  }

  const canPublish = user?.role === "admin" || user?.role === "faculty";
  const canDelete = canPublish;

  return (
    <main className="min-h-screen bg-transparent p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <button
  onClick={() => router.push("/dashboard")}
  className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#245744] hover:text-[#173d32]"
>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
  Back to Dashboard
</button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#20372e]">Campus Notices</h1>
          <p className="mt-2 text-[#718078]">
            Important announcements and updates from your campus.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {success}
          </div>
        )}

        {canPublish && (
          <section className="mb-8 rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-[#20372e]">
              Publish a Notice
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#344b40]">
                  Notice Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  minLength={2}
                  maxLength={200}
                  placeholder="Enter notice title"
                  className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 text-[#20372e] outline-none focus:border-[#245744]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344b40]">
                  Notice Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  minLength={2}
                  rows={4}
                  placeholder="Write your announcement..."
                  className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 text-[#20372e] outline-none focus:border-[#245744]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#194432] px-5 py-3 font-medium text-white hover:bg-[#173d32] disabled:opacity-50"
              >
                {submitting ? "Publishing..." : "Publish Notice"}
              </button>
            </form>
          </section>
        )}

        <section>
          <h2 className="mb-4 text-xl font-semibold text-[#20372e]">
            All Notices ({notices.length})
          </h2>

          {notices.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d8d1c3] bg-[#fffdf8] p-10 text-center text-[#718078]">
              No notices have been published yet.
            </div>
          ) : (
            <div className="space-y-4">
              {notices.map((notice) => (
                <article
                  key={notice.id}
                  className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold text-[#20372e]">
                        {notice.title}
                      </h3>

                      <p className="mt-3 whitespace-pre-wrap text-[#344b40]">
                        {notice.content}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#718078]">
                        <span>
                          Posted by: {notice.created_by_name || "Unknown User"}
                        </span>
                        <span>
                          {notice.created_at
                            ? new Date(notice.created_at).toLocaleString()
                            : ""}
                        </span>
                      </div>
                    </div>

                    {canDelete && (
                      <div className="shrink-0">
                        <button
                          onClick={() => handleDelete(notice.id)}
                          disabled={deletingId === notice.id}
                          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === notice.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}


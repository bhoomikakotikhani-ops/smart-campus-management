
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Notification = {
  id: number;
  user_id: number;
  title: string;
  message: string;
  notification_type: string;
  related_id: number | null;
  is_read: boolean;
  created_at: string;
};

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  async function loadNotifications(token: string) {
    const response = await fetch(`${API_URL}/notifications`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Could not load notifications.");
    }

    setNotifications(await response.json());
  }

  useEffect(() => {
    async function initialize() {
      const token = localStorage.getItem("smart_campus_token");
      const savedUser = localStorage.getItem("smart_campus_user");

      if (!token || !savedUser) {
        router.replace("/login");
        return;
      }

      try {
        await loadNotifications(token);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [router]);

  async function markAsRead(id: number) {
    const token = localStorage.getItem("smart_campus_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setUpdating(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/notifications/${id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not update notification.");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, is_read: true } : item
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setUpdating(false);
    }
  }

  async function markAllAsRead() {
    const token = localStorage.getItem("smart_campus_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setUpdating(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/notifications/read-all`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not update notifications.");
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, is_read: true }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setUpdating(false);
    }
  }

  const unreadCount = notifications.filter((item) => !item.is_read).length;

  if (loading) {
    return (
      <main className="min-h-screen p-8 text-[#20372e]">
        Loading notifications...
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_10%_10%,rgba(197,164,92,0.16),transparent_35%),radial-gradient(ellipse_at_90%_80%,rgba(36,87,68,0.12),transparent_35%),#f5f1e8] p-6 md:p-10">
      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#98732f]">
              Updates and Alerts
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#20372e]">
              Notifications
            </h1>
            <p className="mt-2 text-[#718078]">
              Stay updated with campus activities and announcements.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] px-6 py-4 shadow-sm">
            <p className="text-sm text-[#718078]">Unread notifications</p>
            <p className="mt-1 text-3xl font-bold text-[#245744]">
              {unreadCount}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-5 flex justify-end">
          <button
            onClick={markAllAsRead}
            disabled={updating || unreadCount === 0}
            className="rounded-xl bg-[#245744] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#194432] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark All as Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-[#e5e0d4] bg-[#fffdf8] px-6 py-16 text-center shadow-sm md:py-20">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#e3ece3] opacity-70" />
            <div className="absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-[#f2ead8] opacity-80" />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#173d32] shadow-lg shadow-[#173d32]/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-9 w-9"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </div>

            <div className="relative mt-7">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#98732f]">
                Your Campus Updates
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#20372e] md:text-3xl">
                You're all caught up
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#718078]">
                There are no new updates right now. Important announcements,
                events, timetable changes and other campus activities will
                appear here.
              </p>
              <div className="mx-auto mt-7 h-1 w-16 rounded-full bg-[#c5a45c]" />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((item) => (
              <article
                key={item.id}
                className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                  item.is_read
                    ? "border-[#e5e0d4] bg-[#fffdf8]"
                    : "border-[#cbdccf] bg-[#e3ece3]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#173d32] text-sm font-bold text-white">
                      {item.is_read ? "✓" : "!"}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-[#20372e]">
                          {item.title}
                        </h2>
                        {!item.is_read && (
                          <span className="rounded-full bg-[#245744] px-2.5 py-1 text-xs font-semibold text-white">
                            New
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-[#718078]">
                        {item.message}
                      </p>

                      <p className="mt-3 text-xs text-[#718078]">
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {!item.is_read && (
                    <button
                      onClick={() => markAsRead(item.id)}
                      disabled={updating}
                      className="text-sm font-semibold text-[#245744] hover:text-[#98732f] disabled:opacity-50"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Event = {
  id: number;
  title: string;
  description: string | null;
  event_date: string;
  event_time: string | null;
  venue: string;
  created_by: number;
  created_at: string;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

export default function EventsPage() {
  const router = useRouter();

  const [events, setEvents] = useState<Event[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registeringId, setRegisteringId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [venue, setVenue] = useState("");

  async function loadEvents(token: string) {
    const response = await fetch(`${API_URL}/events`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Could not load events.");
    }

    setEvents(await response.json());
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
        setUser(JSON.parse(savedUser) as User);
        await loadEvents(token);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    initialize();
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
      const params = new URLSearchParams({
        title,
        description,
        event_date: eventDate,
        venue,
      });

      if (eventTime) {
        params.set("event_time", eventTime);
      }

      const response = await fetch(`${API_URL}/events?${params.toString()}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not create event.");
      }

      setSuccess("Event published successfully.");
      setTitle("");
      setDescription("");
      setEventDate("");
      setEventTime("");
      setVenue("");

      await loadEvents(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(eventId: number) {
    const token = localStorage.getItem("smart_campus_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setError("");
    setSuccess("");
    setRegisteringId(eventId);

    try {
      const response = await fetch(
        `${API_URL}/events/${eventId}/register`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed.");
      }

      setSuccess(data.message || "Registration successful.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setRegisteringId(null);
    }
  }

  if (loading) {
    return <main className="p-8">Loading events...</main>;
  }

  const canCreate =
    user?.role === "admin" || user?.role === "faculty";

  return (
    <main className="min-h-screen bg-transparent p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#245744]">
            Campus Activities
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#20372e]">
            Campus Events
          </h1>
          <p className="mt-2 text-[#718078]">
            Discover upcoming college events and activities.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
            {success}
          </div>
        )}

        {canCreate && (
          <section className="mb-10 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold text-[#20372e]">
              Publish a New Event
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#344b40]">
                  Event Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-teal-600"
                  placeholder="Enter event title"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344b40]">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-teal-600"
                  rows={3}
                  placeholder="Describe the event"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Event Time
                  </label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#344b40]">
                  Venue
                </label>
                <input
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3"
                  placeholder="Enter event venue"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#245744] px-6 py-3 font-semibold text-white hover:bg-[#194432] disabled:opacity-50"
              >
                {submitting ? "Publishing..." : "Publish Event"}
              </button>
            </form>
          </section>
        )}

        <section>
          <h2 className="mb-5 text-xl font-semibold text-[#20372e]">
            All Events
          </h2>

          {events.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d8d1c3] bg-[#fffdf8] p-10 text-center text-[#718078]">
              No events have been published yet.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {events.map((event) => (
                <article
                  key={event.id}
                  className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm"
                >
                  <span className="rounded-full bg-[#e3ece3] px-3 py-1 text-xs font-semibold text-[#245744]">
                    Campus Event
                  </span>

                  <h3 className="mt-4 text-xl font-bold text-[#20372e]">
                    {event.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#718078]">
                    {event.description || "No description provided."}
                  </p>
                <div className="mt-5 space-y-2 text-sm text-[#718078]">
                  <p>
                <span className="font-semibold text-[#245744]">Date:</span>{" "}
                {event.event_date}
                 </p>
                {event.event_time && (
    <p>
      <span className="font-semibold text-[#245744]">Time:</span>{" "}
      {event.event_time}
    </p>
  )}
  <p>
    <span className="font-semibold text-[#245744]">Venue:</span>{" "}
    {event.venue}
  </p>
</div>
                  {user?.role === "student" && (
                    <button
                      onClick={() => handleRegister(event.id)}
                      disabled={registeringId === event.id}
                      className="mt-6 w-full rounded-lg bg-[#245744] px-4 py-3 font-semibold text-white hover:bg-[#194432] disabled:opacity-50"
                    >
                      {registeringId === event.id
                        ? "Registering..."
                        : "Register for Event"}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

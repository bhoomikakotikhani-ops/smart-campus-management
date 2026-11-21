
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000";

type TimetableEntry = {
  id: number;
  course_id: number;
  faculty_id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string;
};

type Course = {
  id: number;
  course_code: string;
  course_name: string;
  faculty_id: number;
};

type Faculty = {
  id: number;
  full_name: string;
  email: string;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

export default function TimetablePage() {
  const router = useRouter();

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    course_id: "",
    faculty_id: "",
    day_of_week: "Monday",
    start_time: "09:00",
    end_time: "10:00",
    room: "",
  });

  async function loadTimetable() {
    const token = localStorage.getItem("smart_campus_token");
    const savedUser = localStorage.getItem("smart_campus_user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    const currentUser = JSON.parse(savedUser) as User;
    setUser(currentUser);

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    try {
      const timetableResponse = await fetch(`${API_URL}/timetable`, {
        headers,
        cache: "no-store",
      });

      if (!timetableResponse.ok) {
        throw new Error(
          timetableResponse.status === 401
            ? "Session expired. Please log in again."
            : "Could not load timetable."
        );
      }

      const timetableData = await timetableResponse.json();
      setEntries(timetableData);

      if (["admin", "faculty"].includes(currentUser.role.toLowerCase())) {
        const [courseResponse, facultyResponse] = await Promise.all([
          fetch(`${API_URL}/courses`, { headers, cache: "no-store" }),
          fetch(`${API_URL}/faculty`, { headers, cache: "no-store" }),
        ]);

        if (!courseResponse.ok || !facultyResponse.ok) {
          throw new Error("Could not load courses or faculty.");
        }

        const courseData = await courseResponse.json();
        const facultyData = await facultyResponse.json();

        setCourses(courseData);
        setFaculty(facultyData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTimetable();
  }, [router]);

  function getCourseName(courseId: number) {
    const course = courses.find((item) => item.id === courseId);
    return course
      ? `${course.course_code} - ${course.course_name}`
      : `Course #${courseId}`;
  }

  function getFacultyName(facultyId: number) {
    const member = faculty.find((item) => item.id === facultyId);
    return member ? member.full_name : `Faculty #${facultyId}`;
  }

  function handleCourseChange(courseId: string) {
    const selectedCourse = courses.find(
      (course) => course.id === Number(courseId)
    );

    setForm({
      ...form,
      course_id: courseId,
      faculty_id: selectedCourse ? String(selectedCourse.faculty_id) : "",
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = localStorage.getItem("smart_campus_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/timetable`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          course_id: Number(form.course_id),
          faculty_id: Number(form.faculty_id),
          day_of_week: form.day_of_week,
          start_time: form.start_time,
          end_time: form.end_time,
          room: form.room.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Could not create timetable entry."
        );
      }

      setMessage("Timetable entry created successfully.");
      setShowForm(false);
      setForm({
        course_id: "",
        faculty_id: "",
        day_of_week: "Monday",
        start_time: "09:00",
        end_time: "10:00",
        room: "",
      });

      await loadTimetable();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

async function handleDelete(timetableId: number) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this timetable entry?"
  );

  if (!confirmed) return;

  const token = localStorage.getItem("smart_campus_token");

  try {
    const response = await fetch(
      `${API_URL}/timetable/${timetableId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not delete timetable entry.");
    }

    setEntries((previous) =>
      previous.filter((entry) => entry.id !== timetableId)
    );

    setMessage("Timetable entry deleted successfully.");
    setError("");
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    );
  }
}

  const isAdmin = ["admin", "faculty"].includes(
  user?.role.toLowerCase() || ""
);
  const sortedEntries = [...entries].sort((a, b) => {
    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    const dayDifference =
      days.indexOf(a.day_of_week) - days.indexOf(b.day_of_week);

    return dayDifference || a.start_time.localeCompare(b.start_time);
  });

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading timetable...</p>
      </main>
    );
  }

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

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#20372e]">
              Timetable Management
            </h1>
            <p className="mt-2 text-[#718078]">
              View and manage your campus class schedules.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                setShowForm(!showForm);
                setError("");
                setMessage("");
              }}
              className="rounded-lg bg-[#245744] px-5 py-3 font-medium text-white hover:bg-[#194432]"
            >
              {showForm ? "Close Form" : "+ Add Timetable"}
            </button>
          )}
        </div>

        {message && (
          <div className="mt-5 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {showForm && isAdmin && (
          <section className="mt-8 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#20372e]">
              Create Timetable Entry
            </h2>

            <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#344b40]">
                  Course
                </label>
                <select
                  required
                  value={form.course_id}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="w-full rounded-lg border border-[#d8d1c3] p-3"
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.course_code} - {course.course_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#344b40]">
                  Assigned Faculty
                </label>
                <select
                  required
                  value={form.faculty_id}
                  onChange={(e) =>
                    setForm({ ...form, faculty_id: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d8d1c3] p-3"
                >
                  <option value="">Select faculty</option>
                  {faculty
                    .filter(
                      (member) =>
                        !form.course_id ||
                        courses.find(
                          (course) =>
                            course.id === Number(form.course_id)
                        )?.faculty_id === member.id
                    )
                    .map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.full_name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#344b40]">
                  Day
                </label>
                <select
                  value={form.day_of_week}
                  onChange={(e) =>
                    setForm({ ...form, day_of_week: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d8d1c3] p-3"
                >
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#344b40]">
                  Classroom / Room
                </label>
                <input
                  required
                  maxLength={50}
                  value={form.room}
                  onChange={(e) =>
                    setForm({ ...form, room: e.target.value })
                  }
                  placeholder="e.g. Room 101"
                  className="w-full rounded-lg border border-[#d8d1c3] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#344b40]">
                  Start Time
                </label>
                <input
                  required
                  type="time"
                  value={form.start_time}
                  onChange={(e) =>
                    setForm({ ...form, start_time: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d8d1c3] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#344b40]">
                  End Time
                </label>
                <input
                  required
                  type="time"
                  min={form.start_time}
                  value={form.end_time}
                  onChange={(e) =>
                    setForm({ ...form, end_time: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d8d1c3] p-3"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving || !form.course_id || !form.faculty_id}
                  className="rounded-lg bg-[#245744] px-6 py-3 font-medium text-white hover:bg-[#194432] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Create Timetable Entry"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-[#20372e]">
            Class Schedule
          </h2>

          {sortedEntries.length === 0 ? (
            <div className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-10 text-center">
              <p className="font-medium text-[#344b40]">
                No timetable entries found.
              </p>
              <p className="mt-2 text-sm text-[#718078]">
                {isAdmin
                  ? "Use Add Timetable to create the first schedule."
                  : "Your schedule will appear here when entries are available."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sortedEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm"
                >
                  <p className="font-semibold text-[#245744]">
                    {entry.day_of_week}
                  </p>

                  <h3 className="mt-3 text-lg font-bold text-[#20372e]">
                    {getCourseName(entry.course_id)}
                  </h3>

                  <p className="mt-2 text-sm text-[#718078]">
                    Faculty: {getFacultyName(entry.faculty_id)}
                  </p>

                  <p className="mt-3 text-sm font-medium text-[#344b40]">
                    {entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}
                  </p>

                  <p className="mt-2 text-sm text-[#718078]">
                    Room: {entry.room}
                  </p>


{isAdmin && (
  <button
    onClick={() => handleDelete(entry.id)}
    className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
  >
    Delete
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


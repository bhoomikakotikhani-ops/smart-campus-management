
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Assignment = {
  id: number;
  course_id: number;
  faculty_id: number;
  title: string;
  description: string | null;
  due_date: string;
  max_marks: number;
};

type Course = {
  id: number;
  course_code: string;
  course_name: string;
  faculty_id: number;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

export default function AssignmentsPage() {
  const router = useRouter();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    course_id: "",
    title: "",
    description: "",
    due_date: "",
    max_marks: "100",
  });

  async function loadAssignments() {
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
      const response = await fetch(`${API_URL}/assignments`, {
        headers,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your login session has expired. Please log in again."
            : "Could not load assignments."
        );
      }

      setAssignments(await response.json());

      if (["admin", "faculty"].includes(currentUser.role.toLowerCase())) {
        const courseResponse = await fetch(`${API_URL}/courses`, {
          headers,
          cache: "no-store",
        });

        if (!courseResponse.ok) {
          throw new Error("Could not load courses.");
        }

        setCourses(await courseResponse.json());
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssignments();
  }, [router]);

  const role = user?.role.toLowerCase();
  const canCreate = role === "admin" || role === "faculty";

async function handleDelete(assignmentId: number) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this assignment?"
  );

  if (!confirmed) return;

  const token = localStorage.getItem("smart_campus_token");

  try {
    const response = await fetch(
      `${API_URL}/assignments/${assignmentId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not delete assignment.");
    }

    setAssignments((previous) =>
      previous.filter((assignment) => assignment.id !== assignmentId)
    );

    setMessage("Assignment deleted successfully.");
    setError("");
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    );
  }
}

  const availableCourses = courses.filter(
    (course) => role === "admin" || course.faculty_id === user?.id
  );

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
      const response = await fetch(`${API_URL}/assignments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          course_id: Number(form.course_id),
          title: form.title.trim(),
          description: form.description.trim() || null,
          due_date: new Date(form.due_date).toISOString(),
          max_marks: Number(form.max_marks),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not create assignment.");
      }

      setMessage("Assignment created successfully.");
      setShowForm(false);
      setForm({
        course_id: "",
        title: "",
        description: "",
        due_date: "",
        max_marks: "100",
      });

      await loadAssignments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading assignments...</p>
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
              Assignments
            </h1>
            <p className="mt-2 text-[#718078]">
              View and manage course assignments.
            </p>
          </div>

          {canCreate && (
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg bg-[#245744] px-5 py-3 font-medium text-white hover:bg-[#194432]"
            >
              {showForm ? "Close Form" : "+ Add Assignment"}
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

        {showForm && canCreate && (
          <section className="mt-8 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#20372e]">
              Create Assignment
            </h2>

            {availableCourses.length === 0 ? (
              <p className="text-sm text-[#98732f]">
                No courses are assigned to you. Assign a course before
                creating an assignment.
              </p>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="grid gap-5 sm:grid-cols-2"
              >
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[#344b40]">
                    Course
                  </label>
                  <select
                    required
                    value={form.course_id}
                    onChange={(e) =>
                      setForm({ ...form, course_id: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d8d1c3] p-3"
                  >
                    <option value="">Select course</option>
                    {availableCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.course_code} - {course.course_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[#344b40]">
                    Assignment Title
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={200}
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Enter assignment title"
                    className="w-full rounded-lg border border-[#d8d1c3] p-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[#344b40]">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Describe the assignment..."
                    className="w-full rounded-lg border border-[#d8d1c3] p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#344b40]">
                    Due Date and Time
                  </label>
                  <input
                    required
                    type="datetime-local"
                    value={form.due_date}
                    onChange={(e) =>
                      setForm({ ...form, due_date: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d8d1c3] p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#344b40]">
                    Maximum Marks
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    max="100000"
                    step="0.01"
                    value={form.max_marks}
                    onChange={(e) =>
                      setForm({ ...form, max_marks: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d8d1c3] p-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={saving || !form.course_id}
                    className="rounded-lg bg-[#245744] px-6 py-3 font-medium text-white hover:bg-[#194432] disabled:opacity-50"
                  >
                    {saving ? "Creating..." : "Create Assignment"}
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-[#20372e]">
            Existing Assignments
          </h2>

          {assignments.length === 0 ? (
            <div className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-10 text-center">
              <p className="font-medium text-[#344b40]">
                No assignments found.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {assignments.map((assignment) => {
                const course = courses.find(
                  (item) => item.id === assignment.course_id
                );

                return (
                  <article
                    key={assignment.id}
                    className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm"
                  >
                    <p className="text-sm font-medium text-[#245744]">
                      {course
                        ? `${course.course_code} - ${course.course_name}`
                        : `Course #${assignment.course_id}`}
                    </p>

                    <h3 className="mt-3 text-lg font-bold text-[#20372e]">
                      {assignment.title}
                    </h3>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-[#718078]">
                      {assignment.description || "No description provided."}
                    </p>

                    <div className="mt-5 border-t border-[#eee9df] pt-4 text-sm text-[#718078]">
                      <p>
                        <span className="font-medium">Due:</span>{" "}
                        {new Date(assignment.due_date).toLocaleString()}
                      </p>
                      <p className="mt-2">
                        <span className="font-medium">Maximum Marks:</span>{" "}
                        {assignment.max_marks}
                      </p>
                    </div>

                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}


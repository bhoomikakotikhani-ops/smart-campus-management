
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Course = {
  id: number;
  course_code: string;
  course_name: string;
  description: string | null;
  credits: number;
  faculty_id: number;
  department_id: number | null;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

const emptyForm = {
  course_code: "",
  course_name: "",
  description: "",
  credits: 3,
  faculty_id: 3,
  department_id: "",
};

export default function CoursesPage() {
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<number[]>([]);
  const [enrollingId, setEnrollingId] = useState<number | null>(null); 

  const isAdmin = user?.role === "admin";
const isFaculty = user?.role === "faculty";
const canManageCourses = isAdmin || isFaculty;

  async function loadCourses() {
    const token = localStorage.getItem("smart_campus_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    const response = await fetch(`${API_URL}/courses`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Could not load courses.");
    }

    const courseData = await response.json();
setCourses(courseData);

const savedUser = localStorage.getItem("smart_campus_user");

if (savedUser) {
  const currentUser = JSON.parse(savedUser) as User;

  if (currentUser.role === "student") {
    const enrollmentResponse = await fetch(`${API_URL}/enrollments`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!enrollmentResponse.ok) {
      throw new Error("Could not load your enrollments.");
    }

    const enrollmentData = await enrollmentResponse.json();

    setEnrolledCourseIds(
      enrollmentData.map((enrollment: { course_id: number }) => enrollment.course_id)
    );
  }
}
  }

  useEffect(() => {
    const savedUser = localStorage.getItem("smart_campus_user");

    if (!localStorage.getItem("smart_campus_token") || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      setUser(JSON.parse(savedUser) as User);
    } catch {
      router.replace("/login");
      return;
    }

    loadCourses()
      .catch((err) => setError(err.message || "Could not load courses."))
      .finally(() => setLoading(false));
  }, [router]);

  function startEdit(course: Course) {
    setEditingId(course.id);
    setForm({
      course_code: course.course_code,
      course_name: course.course_name,
      description: course.description || "",
      credits: course.credits,
      faculty_id: course.faculty_id,
      department_id: course.department_id?.toString() || "",
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setSuccess("");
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
    setSuccess("");

    const payload = {
      course_code: form.course_code.trim(),
      course_name: form.course_name.trim(),
      description: form.description.trim() || null,
      credits: Number(form.credits),
      faculty_id: Number(form.faculty_id),
      department_id: form.department_id
        ? Number(form.department_id)
        : null,
    };

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/courses/${editingId}`
          : `${API_URL}/courses`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Could not save course. Check the entered details."
        );
      }

      await loadCourses();
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setSuccess(
        editingId ? "Course updated successfully." : "Course added successfully."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(course: Course) {
    if (
      !window.confirm(
        `Delete ${course.course_code} - ${course.course_name}?`
      )
    ) {
      return;
    }

    const token = localStorage.getItem("smart_campus_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/courses/${course.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not delete course.");
      }

      await loadCourses();
      setSuccess("Course deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }


  async function handleEnroll(course: Course) {
    const token = localStorage.getItem("smart_campus_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setEnrollingId(course.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          course_id: course.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not enroll in this course.");
      }

      setEnrolledCourseIds((previous) => [...previous, course.id]);
      setSuccess(`Successfully enrolled in ${course.course_name}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Enrollment failed."
      );
    } finally {
      setEnrollingId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading courses...</p>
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

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#245744]">
              Smart Campus Management
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#20372e]">
             {canManageCourses ? "Course Management" : "My Courses"}
            </h1>
            <p className="mt-2 text-[#718078]">
              View and manage academic courses.
            </p>
          </div>
          
            {canManageCourses && (
            <button
              onClick={startAdd}
              className="rounded-xl bg-[#245744] px-5 py-3 font-semibold text-white shadow hover:bg-[#194432]"
            >
              + Add Course
            </button>
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {showForm && canManageCourses && (
          <section className="mb-8 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#20372e]">
              {editingId ? "Edit Course" : "Add New Course"}
            </h2>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium text-[#344b40]">
                Course Code *
                <input
                  required
                  value={form.course_code}
                  onChange={(e) =>
                    setForm({ ...form, course_code: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d8d1c3] p-3"
                  placeholder="e.g. CS401"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40]">
                Course Name *
                <input
                  required
                  value={form.course_name}
                  onChange={(e) =>
                    setForm({ ...form, course_name: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d8d1c3] p-3"
                  placeholder="e.g. Machine Learning"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40]">
                Faculty ID *
                <input
                  required
                  type="number"
                  min="1"
                  value={form.faculty_id}
                  onChange={(e) =>
                    setForm({ ...form, faculty_id: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d8d1c3] p-3"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40]">
                Department ID
                <input
                  type="number"
                  min="1"
                  value={form.department_id}
                  onChange={(e) =>
                    setForm({ ...form, department_id: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d8d1c3] p-3"
                  placeholder="Optional"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40]">
                Credits *
                <input
                  required
                  type="number"
                  min="1"
                  max="10"
                  value={form.credits}
                  onChange={(e) =>
                    setForm({ ...form, credits: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d8d1c3] p-3"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40] md:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d8d1c3] p-3"
                  rows={3}
                  placeholder="Course description"
                />
              </label>

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#245744] px-5 py-3 font-semibold text-white hover:bg-[#194432] disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Course"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setError("");
                  }}
                  className="rounded-lg border border-[#d8d1c3] px-5 py-3 font-semibold text-[#344b40] hover:bg-[#f5f1e8]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="mb-6 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
          <p className="text-sm text-[#718078]">Total Courses</p>
          <p className="mt-1 text-3xl font-bold text-[#20372e]">
            {courses.length}
          </p>
        </section>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-10 text-center">
            <h2 className="text-lg font-semibold text-[#20372e]">
              No courses available
            </h2>
            <p className="mt-2 text-sm text-[#718078]">
              Courses will appear here when they are created.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <article
                key={course.id}
                className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="rounded-lg bg-[#e3ece3] px-3 py-1 text-xs font-bold text-[#245744]">
                    {course.course_code}
                  </span>
                  <span className="text-sm text-[#718078]">
                    {course.credits} credits
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#20372e]">
                  {course.course_name}
                </h2>

                <p className="mt-2 min-h-12 text-sm text-[#718078]">
                  {course.description || "No description provided."}
                </p>

                <div className="mt-4 space-y-1 text-xs text-[#718078]">
                  <p>Faculty ID: {course.faculty_id}</p>
                  <p>Department ID: {course.department_id ?? "Not assigned"}</p>
                </div>

                {(isAdmin || (isFaculty && course.faculty_id === user?.id)) && (
                  <div className="mt-5 flex gap-3 border-t border-[#eee9df] pt-4">
                    <button
                      onClick={() => startEdit(course)}
                      className="flex-1 rounded-lg bg-[#e3ece3] px-3 py-2 text-sm font-semibold text-[#245744] hover:bg-[#e3ece3]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course)}
                      className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                )}
                {user?.role === "student" && (
  <div className="mt-5 border-t border-[#eee9df] pt-4">
    {enrolledCourseIds.includes(course.id) ? (
      <button
        disabled
        className="w-full rounded-lg bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700"
      >
        Enrolled
      </button>
    ) : (
      <button
        onClick={() => handleEnroll(course)}
        disabled={enrollingId === course.id}
        className="w-full rounded-lg bg-[#245744] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#194432] disabled:opacity-50"
      >
        {enrollingId === course.id ? "Enrolling..." : "Enroll"}
      </button>
    )}
  </div>
   )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}



"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000";

type Student = {
  id: number;
  full_name: string;
  email: string;
  roll_number: string | null;
  department_id: number | null;
  semester: number | null;
  admission_year: number | null;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

type StudentForm = {
  full_name: string;
  email: string;
  password: string;
  roll_number: string;
  department_id: string;
  semester: string;
  admission_year: string;
};

const emptyForm: StudentForm = {
  full_name: "",
  email: "",
  password: "",
  roll_number: "",
  department_id: "",
  semester: "",
  admission_year: "",
};

export default function StudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("smart_campus_token")
      : null;

  async function loadStudents() {
    const currentToken = localStorage.getItem("smart_campus_token");

    const response = await fetch(`${API_URL}/students`, {
      headers: {
        Authorization: `Bearer ${currentToken}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? "You are not authorized to view students."
          : "Could not load student information."
      );
    }

    setStudents(await response.json());
  }

  useEffect(() => {
    async function initializePage() {
      const savedToken = localStorage.getItem("smart_campus_token");
      const savedUser = localStorage.getItem("smart_campus_user");

      if (!savedToken || !savedUser) {
        router.replace("/login");
        return;
      }

      try {
        const parsedUser = JSON.parse(savedUser) as User;
        setUser(parsedUser);

        if (parsedUser.role !== "admin") {
          setError("Only administrators can manage student accounts.");
          setLoading(false);
          return;
        }

        await loadStudents();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, [router]);

  function updateField(
    field: keyof StudentForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function startEdit(student: Student) {
    setEditingId(student.id);
    setForm({
      full_name: student.full_name,
      email: student.email,
      password: "",
      roll_number: student.roll_number || "",
      department_id: student.department_id?.toString() || "",
      semester: student.semester?.toString() || "",
      admission_year: student.admission_year?.toString() || "",
    });
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Please log in again.");
      return;
    }

    setSaving(true);

    const payload: Record<string, unknown> = {
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      roll_number: form.roll_number.trim() || null,
      department_id: form.department_id
        ? Number(form.department_id)
        : null,
      semester: form.semester ? Number(form.semester) : null,
      admission_year: form.admission_year
        ? Number(form.admission_year)
        : null,
    };

    if (!editingId) {
      payload.password = form.password;
    }

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/students/${editingId}`
          : `${API_URL}/students`,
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
          data.detail || "Could not save student information."
        );
      }

      setMessage(
        editingId
          ? "Student updated successfully."
          : "Student created successfully."
      );
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(student: Student) {
    const confirmed = window.confirm(
      `Deactivate ${student.full_name}'s account? Their academic records will be preserved.`
    );

    if (!confirmed || !token) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/students/${student.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not deactivate student.");
      }

      setMessage(`${student.full_name}'s account was deactivated.`);
      await loadStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase();

    return (
      student.full_name.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      (student.roll_number || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading students...</p>
      </main>
    );
  }

  if (user?.role !== "admin") {
    return (
      <main className="min-h-screen bg-transparent p-8">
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
        <p className="text-red-600">
          {error || "Administrator access required."}
        </p>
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

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#20372e]">
              Student Management
            </h1>
            <p className="mt-2 text-[#718078]">
              Manage student accounts and academic information.
            </p>
          </div>

          <button
            onClick={startCreate}
            className="rounded-lg bg-[#194432] px-5 py-3 font-semibold text-white hover:bg-[#173d32]"
          >
            + Add Student
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <p className="text-sm text-[#718078]">Active Students</p>
            <p className="mt-2 text-3xl font-bold text-[#20372e]">
              {students.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <p className="text-sm text-[#718078]">Search Results</p>
            <p className="mt-2 text-3xl font-bold text-[#20372e]">
              {filteredStudents.length}
            </p>
          </div>
        </div>

        {showForm && (
          <section className="mb-8 rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#20372e]">
                {editingId ? "Edit Student" : "Add New Student"}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="text-[#718078] hover:text-[#20372e]"
              >
                âœ•
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Full Name *
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.full_name}
                    onChange={(e) => updateField("full_name", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                    placeholder="Student full name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                    placeholder="student@example.com"
                  />
                </div>

                {!editingId && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-[#344b40]">
                      Temporary Password *
                    </label>
                    <input
                      required
                      type="password"
                      minLength={8}
                      maxLength={128}
                      value={form.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                      placeholder="At least 8 characters"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Roll Number
                  </label>
                  <input
                    value={form.roll_number}
                    onChange={(e) => updateField("roll_number", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                    placeholder="e.g. CSE2026001"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Department ID
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.department_id}
                    onChange={(e) => updateField("department_id", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                    placeholder="e.g. 1"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Semester
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={form.semester}
                    onChange={(e) => updateField("semester", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                   placeholder="1-12"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Admission Year
                  </label>
                  <input
                    type="number"
                    min="2000"
                    value={form.admission_year}
                    onChange={(e) => updateField("admission_year", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
                    placeholder="e.g. 2024"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#194432] px-6 py-3 font-semibold text-white hover:bg-[#173d32] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Student"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-lg border border-[#d8d1c3] px-6 py-3 font-medium text-[#344b40] hover:bg-[#f5f1e8]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-xl border border-[#e5e0d4] bg-[#fffdf8] shadow-sm">
          <div className="border-b border-[#e5e0d4] p-5">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or roll number..."
              className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 outline-none focus:border-[#245744]"
            />
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-10 text-center text-[#718078]">
              No students found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f5f1e8] text-[#718078]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Roll Number</th>
                    <th className="px-5 py-4 font-semibold">Department ID</th>
                    <th className="px-5 py-4 font-semibold">Semester</th>
                    <th className="px-5 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-[#f5f1e8]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#20372e]">
                          {student.full_name}
                        </p>
                        <p className="mt-1 text-[#718078]">
                          {student.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-[#344b40]">
                        {student.roll_number || "â€”"}
                      </td>

                      <td className="px-5 py-4 text-[#344b40]">
                        {student.department_id ?? "â€”"}
                      </td>

                      <td className="px-5 py-4 text-[#344b40]">
                        {student.semester ?? "â€”"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => startEdit(student)}
                            className="font-medium text-[#245744] hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDeactivate(student)}
                            className="font-medium text-red-600 hover:underline"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}


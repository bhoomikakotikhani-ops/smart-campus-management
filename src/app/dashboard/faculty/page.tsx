
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Faculty = {
  id: number;
  full_name: string;
  email: string;
  employee_id: string | null;
  department_id: number | null;
  designation: string | null;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

type FacultyForm = {
  full_name: string;
  email: string;
  password: string;
  employee_id: string;
  department_id: string;
  designation: string;
};

const emptyForm: FacultyForm = {
  full_name: "",
  email: "",
  password: "",
  employee_id: "",
  department_id: "",
  designation: "",
};

export default function FacultyPage() {
  const router = useRouter();

  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FacultyForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("smart_campus_token")
      : null;

  async function loadFaculty() {
    const currentToken = localStorage.getItem("smart_campus_token");

    const response = await fetch(`${API_URL}/faculty`, {
      headers: {
        Authorization: `Bearer ${currentToken}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? "You are not authorized to view faculty."
          : "Could not load faculty information."
      );
    }

    setFaculty(await response.json());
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
          setError("Only administrators can manage faculty accounts.");
          setLoading(false);
          return;
        }

        await loadFaculty();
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

  function updateField(field: keyof FacultyForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function startEdit(member: Faculty) {
    setEditingId(member.id);
    setForm({
      full_name: member.full_name,
      email: member.email,
      password: "",
      employee_id: member.employee_id || "",
      department_id: member.department_id?.toString() || "",
      designation: member.designation || "",
    });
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

    if (!editingId && !form.password) {
      setError("Please enter a temporary password.");
      return;
    }

    setSaving(true);

    const payload: Record<string, unknown> = {
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      employee_id: form.employee_id.trim() || null,
      department_id: form.department_id
        ? Number(form.department_id)
        : null,
      designation: form.designation.trim() || null,
    };

    if (!editingId) {
      payload.password = form.password;
    }

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/faculty/${editingId}`
          : `${API_URL}/faculty`,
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
        throw new Error(data.detail || "Could not save faculty information.");
      }

      setMessage(
        editingId
          ? "Faculty updated successfully."
          : "Faculty account created successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadFaculty();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(member: Faculty) {
    const confirmed = window.confirm(
      `Deactivate ${member.full_name}'s account? Their records will be preserved.`
    );

    if (!confirmed || !token) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/faculty/${member.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not deactivate faculty.");
      }

      setMessage(`${member.full_name}'s account was deactivated.`);
      await loadFaculty();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  const filteredFaculty = faculty.filter((member) => {
    const query = search.toLowerCase();

    return (
      member.full_name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      (member.employee_id || "").toLowerCase().includes(query) ||
      (member.designation || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading faculty...</p>
      </main>
    );
  }

  if (user?.role !== "admin") {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="mb-6 text-red-600">
          {error || "You are not authorized to access this page."}
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="text-sm font-medium text-[#245744] hover:underline"
        >
          Back to Dashboard
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-transparent p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <button
  onClick={() => router.push("/dashboard")}
  className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#245744] hover:text-[#173d32]"
>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
  Back to Dashboard
</button>

            <h1 className="text-3xl font-bold text-[#20372e]">
              Faculty Management
            </h1>

            <p className="mt-2 text-[#718078]">
              Manage faculty accounts and department information.
            </p>
          </div>

          <button
            onClick={startCreate}
            className="rounded-lg bg-[#194432] px-5 py-3 font-medium text-white hover:bg-[#173d32]"
          >
            + Add Faculty
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <p className="text-sm text-[#718078]">Active Faculty</p>
            <p className="mt-2 text-3xl font-bold text-[#20372e]">
              {faculty.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <p className="text-sm text-[#718078]">Search Results</p>
            <p className="mt-2 text-3xl font-bold text-[#20372e]">
              {filteredFaculty.length}
            </p>
          </div>
        </div>

        <div className="mb-5 rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, employee ID or designation..."
            className="w-full rounded-lg border border-[#d8d1c3] px-4 py-3 text-[#20372e] outline-none focus:border-[#245744]"
          />
        </div>

        {showForm && (
          <div className="mb-6 rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold text-[#20372e]">
              {editingId ? "Edit Faculty" : "Add New Faculty"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.full_name}
                    onChange={(e) => updateField("full_name", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-3 py-2 text-[#20372e]"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-3 py-2 text-[#20372e]"
                    placeholder="faculty@example.com"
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
                      value={form.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      className="w-full rounded-lg border border-[#d8d1c3] px-3 py-2 text-[#20372e]"
                      placeholder="Enter temporary password"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Employee ID
                  </label>
                  <input
                    value={form.employee_id}
                    onChange={(e) => updateField("employee_id", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-3 py-2 text-[#20372e]"
                    placeholder="Enter employee ID"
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
                    className="w-full rounded-lg border border-[#d8d1c3] px-3 py-2 text-[#20372e]"
                    placeholder="Enter department ID"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#344b40]">
                    Designation
                  </label>
                  <input
                    value={form.designation}
                    onChange={(e) => updateField("designation", e.target.value)}
                    className="w-full rounded-lg border border-[#d8d1c3] px-3 py-2 text-[#20372e]"
                    placeholder="e.g. Assistant Professor"
                  />
                </div>

              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#194432] px-5 py-2.5 font-medium text-white hover:bg-[#173d32] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Faculty"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-lg border border-[#d8d1c3] px-5 py-2.5 font-medium text-[#344b40] hover:bg-[#eee9df]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-[#e5e0d4] bg-[#fffdf8] shadow-sm">
          <div className="border-b border-[#e5e0d4] p-5">
            <h2 className="text-lg font-semibold text-[#20372e]">
              Faculty Directory
            </h2>
            <p className="mt-1 text-sm text-[#718078]">
              {filteredFaculty.length} faculty member(s) found
            </p>
          </div>

          {filteredFaculty.length === 0 ? (
            <div className="p-10 text-center text-[#718078]">
              No faculty members found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f5f1e8] text-[#718078]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Name</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Employee ID</th>
                    <th className="px-5 py-4 font-semibold">Department ID</th>
                    <th className="px-5 py-4 font-semibold">Designation</th>
                    <th className="px-5 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredFaculty.map((member) => (
                    <tr key={member.id} className="hover:bg-[#f5f1e8]">
                      <td className="px-5 py-4 font-medium text-[#20372e]">
                        {member.full_name}
                      </td>
                      <td className="px-5 py-4 text-[#718078]">
                        {member.email}
                      </td>
                      <td className="px-5 py-4 text-[#718078]">
                        {member.employee_id || "â€”"}
                      </td>
                      <td className="px-5 py-4 text-[#718078]">
                        {member.department_id ?? "â€”"}
                      </td>
                      <td className="px-5 py-4 text-[#718078]">
                        {member.designation || "â€”"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => startEdit(member)}
                            className="font-medium text-[#245744] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeactivate(member)}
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
        </div>

      </div>
    </main>
  );
}


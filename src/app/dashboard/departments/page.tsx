
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Department = {
  id: number;
  name: string;
  code: string;
  description: string | null;
};

const emptyForm = {
  name: "",
  code: "",
  description: "",
};

export default function DepartmentsPage() {
  const router = useRouter();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const isAdmin = userRole === "admin";

  async function loadDepartments() {
    const token = localStorage.getItem("smart_campus_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    const response = await fetch(`${API_URL}/departments`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Could not load departments.");
    }

    setDepartments(await response.json());
  }

  useEffect(() => {
    const token = localStorage.getItem("smart_campus_token");
    const savedUser = localStorage.getItem("smart_campus_user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);
      setUserRole(user.role);
    } catch {
      router.replace("/login");
      return;
    }

    loadDepartments()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function startEdit(department: Department) {
    setEditingId(department.id);
    setForm({
      name: department.name,
      code: department.code,
      description: department.description || "",
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = localStorage.getItem("smart_campus_token");
    if (!token) return router.replace("/login");

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/departments/${editingId}`
          : `${API_URL}/departments`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name.trim(),
            code: form.code.trim().toUpperCase(),
            description: form.description.trim() || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save department.");
      }

      await loadDepartments();
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setSuccess(
        editingId
          ? "Department updated successfully."
          : "Department created successfully."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(department: Department) {
    if (
      !window.confirm(
        `Delete ${department.name} (${department.code})?`
      )
    ) return;

    const token = localStorage.getItem("smart_campus_token");
    if (!token) return router.replace("/login");

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/departments/${department.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not delete department.");
      }

      await loadDepartments();
      setSuccess("Department deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        Loading departments...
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
              Department Management
            </h1>
            <p className="mt-2 text-[#718078]">
              View and manage academic departments.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={startAdd}
              className="rounded-xl bg-[#245744] px-5 py-3 font-semibold text-white hover:bg-[#194432]"
            >
              + Add Department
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

        {showForm && isAdmin && (
          <section className="mb-8 rounded-2xl border bg-[#fffdf8] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold">
              {editingId ? "Edit Department" : "Add Department"}
            </h2>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium text-[#344b40]">
                Department Name *
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border p-3"
                  placeholder="Computer Science and Engineering"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40]">
                Department Code *
                <input
                  required
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border p-3"
                  placeholder="CSE"
                />
              </label>

              <label className="text-sm font-medium text-[#344b40] md:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border p-3"
                  rows={3}
                  placeholder="Department description"
                />
              </label>

              <div className="flex gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#245744] px-5 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Create Department"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-5 py-3 font-semibold text-[#344b40]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <div className="mb-6 rounded-2xl border bg-[#fffdf8] p-5 shadow-sm">
          <p className="text-sm text-[#718078]">Total Departments</p>
          <p className="mt-1 text-3xl font-bold">{departments.length}</p>
        </div>

        {departments.length === 0 ? (
          <div className="rounded-2xl border bg-[#fffdf8] p-10 text-center text-[#718078]">
            No departments available.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((department) => (
              <article
                key={department.id}
                className="rounded-2xl border bg-[#fffdf8] p-6 shadow-sm"
              >
                <span className="rounded-lg bg-[#e3ece3] px-3 py-1 text-xs font-bold text-[#245744]">
                  {department.code}
                </span>

                <h2 className="mt-4 text-lg font-bold text-[#20372e]">
                  {department.name}
                </h2>

                <p className="mt-2 min-h-12 text-sm text-[#718078]">
                  {department.description || "No description provided."}
                </p>

                <p className="mt-3 text-xs text-[#829087]">
                  Department ID: {department.id}
                </p>

                {isAdmin && (
                  <div className="mt-5 flex gap-3 border-t pt-4">
                    <button
                      onClick={() => startEdit(department)}
                      className="flex-1 rounded-lg bg-[#e3ece3] px-3 py-2 text-sm font-semibold text-[#245744]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(department)}
                      className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                    >
                      Delete
                    </button>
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


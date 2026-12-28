
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000";

type Performance = {
  id: number;
  student_id: number;
  course_id: number;
  assessment_name: string;
  marks_obtained: number;
  max_marks: number;
  grade: string | null;
};

type Student = {
  id: number;
  full_name: string;
  email: string;
};

type Course = {
  id: number;
  course_code: string;
  course_name: string;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

type ResultForm = {
  student_id: string;
  course_id: string;
  assessment_name: string;
  marks_obtained: string;
  max_marks: string;
  grade: string;
};

const emptyForm: ResultForm = {
  student_id: "",
  course_id: "",
  assessment_name: "",
  marks_obtained: "",
  max_marks: "100",
  grade: "",
};

export default function PerformancePage() {
  const router = useRouter();

  const [records, setRecords] = useState<Performance[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ResultForm>(emptyForm);

  const canManage = user?.role === "admin" || user?.role === "faculty";

  async function loadData(token: string) {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const requests = [
      fetch(`${API_URL}/performance`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/courses`, { headers, cache: "no-store" }),
    ];

    if (user?.role !== "student") {
      requests.push(
        fetch(`${API_URL}/students`, { headers, cache: "no-store" })
      );
    }

    const responses = await Promise.all(requests);

    if (responses.some((response) => !response.ok)) {
      throw new Error("Could not load academic performance information.");
    }

    setRecords(await responses[0].json());
    setCourses(await responses[1].json());

    if (responses[2]) {
      setStudents(await responses[2].json());
    }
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
        const parsedUser = JSON.parse(savedUser) as User;
        setUser(parsedUser);

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const requests = [
          fetch(`${API_URL}/performance`, { headers, cache: "no-store" }),
          fetch(`${API_URL}/courses`, { headers, cache: "no-store" }),
        ];

        if (parsedUser.role !== "student") {
          requests.push(
            fetch(`${API_URL}/students`, { headers, cache: "no-store" })
          );
        }

        const responses = await Promise.all(requests);

        if (responses.some((response) => !response.ok)) {
          throw new Error("Could not load academic performance information.");
        }

        setRecords(await responses[0].json());
        setCourses(await responses[1].json());

        if (responses[2]) {
          setStudents(await responses[2].json());
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [router]);

  function updateField(field: keyof ResultForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function startEdit(record: Performance) {
    setEditingId(record.id);
    setForm({
      student_id: record.student_id.toString(),
      course_id: record.course_id.toString(),
      assessment_name: record.assessment_name,
      marks_obtained: record.marks_obtained.toString(),
      max_marks: record.max_marks.toString(),
      grade: record.grade || "",
    });
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    const token = localStorage.getItem("smart_campus_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    const payload = {
      assessment_name: form.assessment_name.trim(),
      marks_obtained: Number(form.marks_obtained),
      max_marks: Number(form.max_marks),
      grade: form.grade.trim() || null,
      ...(!editingId
        ? {
            student_id: Number(form.student_id),
            course_id: Number(form.course_id),
          }
        : {}),
    };

    if (
      !payload.assessment_name ||
      !Number.isFinite(payload.marks_obtained) ||
      !Number.isFinite(payload.max_marks) ||
      payload.max_marks <= 0 ||
      payload.marks_obtained < 0 ||
      payload.marks_obtained > payload.max_marks
    ) {
      setError("Enter valid assessment details and marks.");
      return;
    }

    setSaving(true);

    try {
      const url = editingId
        ? `${API_URL}/performance/${editingId}`
        : `${API_URL}/performance`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save academic result.");
      }

      setMessage(data.message || "Academic result saved successfully.");
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadData(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function getStudentName(id: number) {
    return students.find((student) => student.id === id)?.full_name || `Student #${id}`;
  }

  function getCourseName(id: number) {
    const course = courses.find((item) => item.id === id);
    return course
      ? `${course.course_code} - ${course.course_name}`
      : `Course #${id}`;
  }

  if (loading) {
    return <div className="p-6">Loading academic performance...</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Academic Performance</h1>
          <p className="mt-2 text-gray-600">
            Monitor and manage academic results.
          </p>
        </div>

        {canManage && (
          <button
            onClick={startAdd}
            className="rounded-lg bg-[#245744] px-4 py-2 text-white hover:bg-[#194432]"
          >
            Add Result
          </button>
        )}
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </p>
      )}

      {showForm && canManage && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 space-y-4 rounded-lg border p-5"
        >
          <h2 className="text-lg font-semibold">
            {editingId ? "Edit Academic Result" : "Add Academic Result"}
          </h2>

          {!editingId && (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Student
                </label>
                <select
                  required
                  value={form.student_id}
                  onChange={(e) => updateField("student_id", e.target.value)}
                  className="w-full rounded-lg border p-2"
                >
                  <option value="">Select student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.full_name} ({student.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Course
                </label>
                <select
                  required
                  value={form.course_id}
                  onChange={(e) => updateField("course_id", e.target.value)}
                  className="w-full rounded-lg border p-2"
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.course_code} - {course.course_name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {editingId && (
            <p className="text-sm text-gray-600">
              Student: {getStudentName(Number(form.student_id))}<br />
              Course: {getCourseName(Number(form.course_id))}
            </p>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">
              Assessment Name
            </label>
            <input
              required
              maxLength={150}
              value={form.assessment_name}
              onChange={(e) => updateField("assessment_name", e.target.value)}
              placeholder="e.g. Internal Assessment 1"
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Marks Obtained
              </label>
              <input
                required
                type="number"
                min="0"
                step="any"
                value={form.marks_obtained}
                onChange={(e) => updateField("marks_obtained", e.target.value)}
                className="w-full rounded-lg border p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Maximum Marks
              </label>
              <input
                required
                type="number"
                min="0.01"
                step="any"
                value={form.max_marks}
                onChange={(e) => updateField("max_marks", e.target.value)}
                className="w-full rounded-lg border p-2"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Grade (Optional)
            </label>
            <input
              maxLength={5}
              value={form.grade}
              onChange={(e) => updateField("grade", e.target.value)}
              placeholder="e.g. A+"
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#245744] px-5 py-2 text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Update Result" : "Save Result"}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setForm(emptyForm);
                setError("");
              }}
              className="rounded-lg border px-5 py-2"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {records.length === 0 ? (
        <p className="rounded-lg border p-4">
          No academic performance records available yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                {user?.role !== "student" && (
                  <th className="p-3">Student</th>
                )}
                <th className="p-3">Course</th>
                <th className="p-3">Assessment</th>
                <th className="p-3">Marks</th>
                <th className="p-3">Grade</th>
                {canManage && <th className="p-3">Action</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-t">
                  {user?.role !== "student" && (
                    <td className="p-3">{getStudentName(record.student_id)}</td>
                  )}
                  <td className="p-3">{getCourseName(record.course_id)}</td>
                  <td className="p-3">{record.assessment_name}</td>
                  <td className="p-3">
                    {record.marks_obtained} / {record.max_marks}
                  </td>
                  <td className="p-3">{record.grade || "Not assigned"}</td>
                  {canManage && (
                    <td className="p-3">
                      <button
                        onClick={() => startEdit(record)}
                        className="rounded border px-3 py-1 hover:bg-gray-100"
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}



"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000";

type Attendance = {
  id: number;
  student_id: number;
  course_id: number;
  attendance_date: string;
  status: "present" | "absent" | "late";
  recorded_by: number;
};

type User = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

export default function AttendancePage() {
  const router = useRouter();

  const [records, setRecords] = useState<Attendance[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState("");
  const [status, setStatus] = useState("present");
  const [submitting, setSubmitting] = useState(false);

  async function loadAttendance(token: string) {
    const response = await fetch(`${API_URL}/attendance`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Your login session has expired. Please log in again."
          : "Could not load attendance records."
      );
    }

    const data = await response.json();
    setRecords(data);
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
        const parsedUser: User = JSON.parse(savedUser);
        setUser(parsedUser);

        await loadAttendance(token);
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
      const response = await fetch(`${API_URL}/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          student_id: Number(studentId),
          course_id: Number(courseId),
          attendance_date: attendanceDate,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to record attendance.");
      }

      setSuccess("Attendance recorded successfully.");

      setStudentId("");
      setCourseId("");
      setAttendanceDate("");
      setStatus("present");

      await loadAttendance(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-slate-600">Loading attendance...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-transparent p-6 md:p-10 text-[#20372e]">
      <div className="mx-auto max-w-6xl">

        <button
          onClick={() => router.push("/dashboard")}
          className="mb-6 text-sm font-medium text-blue-700 hover:underline"
        >
          ← Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Attendance Management
          </h1>

          <p className="mt-2 text-slate-600">
            Welcome, {user?.full_name}. View and manage attendance records.
          </p>

          <p className="mt-1 text-sm capitalize text-slate-500">
            Account role: {user?.role}
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {success}
          </div>
        )}

        {(user?.role === "admin" || user?.role === "faculty") && (
          <section className="mb-8 rounded-2xl border border-[#e5e0d4] bg-[#f8f6ef] p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold text-slate-900">
              Mark Attendance
            </h2>

            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Student ID
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Enter student ID"
                  className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Course ID
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  placeholder="Enter course ID"
                  className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Attendance Date
                </label>
                <input
                  type="date"
                  required
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Attendance Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:border-blue-500"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                 className="rounded-xl bg-[#245744] px-6 py-3 font-semibold text-white hover:bg-[#194432] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Record Attendance"}
                </button>
              </div>

            </form>
          </section>
        )}

        <section className="rounded-2xl border border-[#e5e0d4] bg-[#f8f6ef] p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-900">
              Attendance Records
            </h2>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {records.length} Records
            </span>
          </div>

          {records.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No attendance records found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="p-3">ID</th>
                    <th className="p-3">Student ID</th>
                    <th className="p-3">Course ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Recorded By</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-3 text-slate-800">{record.id}</td>
                      <td className="p-3 text-slate-800">{record.student_id}</td>
                      <td className="p-3 text-slate-800">{record.course_id}</td>
                      <td className="p-3 text-slate-800">
                        {record.attendance_date}
                      </td>
                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            record.status === "present"
                              ? "bg-green-100 text-green-700"
                              : record.status === "absent"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td className="p-3 text-slate-800">
                        {record.recorded_by}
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

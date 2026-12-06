"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://smart-campus-backend-2foq.onrender.com";

type Student = {
  id: number;
  full_name: string;
  email: string;
  roll_number: string | null;
  semester: number | null;
  department_id: number | null;
};

type Faculty = {
  id: number;
  full_name: string;
  email: string;
  employee_id: string | null;
  department_id: number | null;
  designation: string | null;
};

export default function UsersPage() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      const token = localStorage.getItem("smart_campus_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [studentResponse, facultyResponse] = await Promise.all([
          fetch(`${API_URL}/students`, { headers, cache: "no-store" }),
          fetch(`${API_URL}/faculty`, { headers, cache: "no-store" }),
        ]);

        if (!studentResponse.ok || !facultyResponse.ok) {
          throw new Error("Could not load user information.");
        }

        const studentData = await studentResponse.json();
        const facultyData = await facultyResponse.json();

        setStudents(studentData);
        setFaculty(facultyData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, [router]);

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

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#20372e]">
            User Management
          </h1>
          <p className="mt-2 text-[#718078]">
            View student and faculty accounts.
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-[#718078]">Loading users...</p>
        ) : (
          <>
            <div className="mb-6 grid gap-5 md:grid-cols-2">
              <section className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
                <p className="text-sm text-[#718078]">Total Students</p>
                <h2 className="mt-2 text-3xl font-bold text-[#20372e]">
                  {students.length}
                </h2>
              </section>

              <section className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
                <p className="text-sm text-[#718078]">Total Faculty</p>
                <h2 className="mt-2 text-3xl font-bold text-[#20372e]">
                  {faculty.length}
                </h2>
              </section>
            </div>

            <section className="mb-8 rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-semibold text-[#20372e]">
                Student Accounts
              </h2>

              {students.length === 0 ? (
                <p className="py-6 text-center text-[#718078]">
                  No students found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b bg-[#f5f1e8] text-[#718078]">
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Roll Number</th>
                        <th className="p-3">Semester</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student.id} className="border-b border-[#eee9df]">
                          <td className="p-3 font-medium text-[#20372e]">
                            {student.full_name}
                          </td>
                          <td className="p-3 text-[#344b40]">
                            {student.email}
                          </td>
                          <td className="p-3 text-[#344b40]">
                            {student.roll_number || "Not assigned"}
                          </td>
                          <td className="p-3 text-[#344b40]">
                            {student.semester ?? "Not assigned"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#e5e0d4] bg-[#fffdf8] p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-semibold text-[#20372e]">
                Faculty Accounts
              </h2>

              {faculty.length === 0 ? (
                <p className="py-6 text-center text-[#718078]">
                  No faculty records found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b bg-[#f5f1e8] text-[#718078]">
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Employee ID</th>
                        <th className="p-3">Designation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {faculty.map((member) => (
                        <tr key={member.id} className="border-b border-[#eee9df]">
                          <td className="p-3 font-medium text-[#20372e]">
                            {member.full_name}
                          </td>
                          <td className="p-3 text-[#344b40]">
                            {member.email}
                          </td>
                          <td className="p-3 text-[#344b40]">
                            {member.employee_id || "Not assigned"}
                          </td>
                          <td className="p-3 text-[#344b40]">
                            {member.designation || "Not assigned"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

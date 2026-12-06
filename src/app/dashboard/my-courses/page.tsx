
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

type Enrollment = {
  id: number;
  course_id: number;
  status: string;
};

export default function MyCoursesPage() {
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMyCourses() {
      const token = localStorage.getItem("smart_campus_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [courseResponse, enrollmentResponse] = await Promise.all([
          fetch(`${API_URL}/courses`, { headers, cache: "no-store" }),
          fetch(`${API_URL}/enrollments`, { headers, cache: "no-store" }),
        ]);

        if (!courseResponse.ok || !enrollmentResponse.ok) {
          throw new Error("Could not load your courses.");
        }

        const allCourses: Course[] = await courseResponse.json();
        const enrollments: Enrollment[] = await enrollmentResponse.json();

        const activeCourseIds = new Set(
          enrollments
            .filter((enrollment) => enrollment.status === "active")
            .map((enrollment) => enrollment.course_id)
        );

        setCourses(
          allCourses.filter((course) => activeCourseIds.has(course.id))
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadMyCourses();
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-transparent p-8">
        <p className="text-[#718078]">Loading your courses...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-transparent p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => router.push("/dashboard")}
          className="mb-6 text-sm font-medium text-[#245744] hover:underline"
        >
          Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#20372e]">
            My Courses
          </h1>
          <p className="mt-2 text-[#718078]">
            View the courses you are currently enrolled in.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
          <p className="text-sm text-[#718078]">Enrolled Courses</p>
          <p className="mt-1 text-3xl font-bold text-[#20372e]">
            {courses.length}
          </p>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-10 text-center">
            <h2 className="text-lg font-semibold text-[#20372e]">
              No enrolled courses yet
            </h2>
            <p className="mt-2 text-sm text-[#718078]">
              Browse available courses and enroll to see them here.
            </p>
            <button
              onClick={() => router.push("/dashboard/courses")}
              className="mt-5 rounded-lg bg-[#245744] px-5 py-3 text-sm font-semibold text-white hover:bg-[#194432]"
            >
              Browse Courses
            </button>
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
                  <p>
                    Department ID: {course.department_id ?? "Not assigned"}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#eee9df] pt-4">
                  <span className="inline-block rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                    Enrolled
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}



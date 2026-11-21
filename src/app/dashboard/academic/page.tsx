"use client";

import { useRouter } from "next/navigation";

export default function AcademicPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-transparent p-8">
      <button
        onClick={() => router.push("/dashboard")}
        className="inline-flex items-center gap-2 rounded-xl border border-[#e5e0d4] bg-[#fffdf8] px-4 py-2.5 font-semibold text-[#245744] shadow-sm hover:bg-[#f2ead8]"
      >
        <svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="2"
  strokeLinecap="round"
  strokeLinejoin="round"
  className="h-4 w-4"
>
  <path d="M19 12H5" />
  <path d="m12 19-7-7 7-7" />
</svg>
        Back to Dashboard
      </button>

      <div className="mt-8 rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-8">
        <h1 className="text-2xl font-bold text-[#20372e]">
          Academic Performance
        </h1>
        <p className="mt-2 text-[#718078]">
          This section is temporarily unavailable.
        </p>
      </div>
    </main>
  );
}
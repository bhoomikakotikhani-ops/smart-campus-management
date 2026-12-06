
"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("https://smart-campus-backend-2foq.onrender.com/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Registration failed. Please try again."
        );
      }

      setSuccess(true);
      setMessage("Account created successfully! You can now log in.");

      setFullName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#dce8d9] opacity-80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-[#eadfc6] opacity-70 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#e5e0d4] bg-[#fffdf8] shadow-2xl shadow-[#173d32]/10 lg:grid-cols-2">

        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#173d32] p-10 text-white lg:flex">
          <div className="absolute -right-24 top-20 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full border-[35px] border-[#c5a45c]/20" />

          <Link href="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c5a45c] text-xl font-bold text-[#173d32]">
              S
            </div>
            <div>
              <p className="text-lg font-bold">SmartCampus</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#d7c18c]">
                Campus Management
              </p>
            </div>
          </Link>

          <div className="relative z-10 py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d7c18c]">
              Begin your journey
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-tight">
              Your next chapter starts{" "}
              <span className="font-serif italic font-medium text-[#d7c18c]">
                here.
              </span>
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
              Create your student account and bring your academic activities,
              campus updates and opportunities together in one place.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">
            <p className="text-xs text-white/55">
              Learning · Community · Growth
            </p>
          </div>
        </section>

        <section className="p-7 sm:p-10 lg:p-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#245744] lg:hidden"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#245744] text-white">
              S
            </span>
            SmartCampus
          </Link>

          <div className="mt-5 lg:mt-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a8047]">
              Join SmartCampus
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#173d32]">
              Create your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#718078]">
              Enter your details to get started with your campus portal.
            </p>
          </div>

          <form onSubmit={handleSignup} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344d3e]">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-[#dedfd3] bg-[#faf9f4] px-4 py-3.5 text-sm text-[#20372e] placeholder:text-[#a0aaa1] outline-none transition focus:border-[#56846b] focus:ring-4 focus:ring-[#245744]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344d3e]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-[#dedfd3] bg-[#faf9f4] px-4 py-3.5 text-sm text-[#20372e] placeholder:text-[#a0aaa1] outline-none transition focus:border-[#56846b] focus:ring-4 focus:ring-[#245744]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344d3e]">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-[#dedfd3] bg-[#faf9f4] px-4 py-3.5 text-sm text-[#20372e] placeholder:text-[#a0aaa1] outline-none transition focus:border-[#56846b] focus:ring-4 focus:ring-[#245744]/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#245744] py-4 text-sm font-bold text-white shadow-lg shadow-[#245744]/15 transition hover:bg-[#194432] disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          {message && (
            <p
              className={`mt-5 rounded-xl border p-3 text-sm ${
                success
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          )}

          <p className="mt-7 text-center text-sm text-[#718078]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-[#245744] hover:underline"
            >
              Login
            </Link>
          </p>

          <div className="mt-8 border-t border-[#e9e5da] pt-5 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#89958b] hover:text-[#245744]"
            >
              ← Back to homepage
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

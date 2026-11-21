
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
}

interface DashboardCard {
  title: string;
  description: string;
  href: string;
  icon: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("smart_campus_token");
    const savedUser = localStorage.getItem("smart_campus_user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      setUser(JSON.parse(savedUser) as User);
    } catch {
      localStorage.removeItem("smart_campus_token");
      localStorage.removeItem("smart_campus_user");
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f5f1e8]">
        <p className="text-sm font-medium text-[#718078]">
          Loading your campus portal...
        </p>
      </div>
    );
  }

  const role = user.role.toLowerCase();

  const roleCards: DashboardCard[] =
    role === "student"
      ? [
          { title: "My Attendance", description: "View your attendance records and status.", href: "/dashboard/attendance", icon: "AT" },
          { title: "My Courses", description: "View your enrolled courses.", href: "/dashboard/my-courses", icon: "CR" },
          { title: "Browse Courses", description: "Explore available courses.", href: "/dashboard/courses", icon: "BC" },
          { title: "My Timetable", description: "Check your class schedule.", href: "/dashboard/timetable", icon: "TT" },
          { title: "Assignments", description: "View and track your assignments.", href: "/dashboard/assignments", icon: "AS" },
          { title: "Academic Performance", description: "Monitor your academic progress.", href: "/dashboard/performance", icon: "AP" },
          { title: "Notices", description: "Read important campus announcements.", href: "/dashboard/notices", icon: "NT" },
        ]
      : role === "faculty"
      ? [
          { title: "Record Attendance", description: "Manage student attendance records.", href: "/dashboard/attendance", icon: "AT" },
          { title: "My Courses", description: "View your assigned courses.", href: "/dashboard/courses", icon: "CR" },
          { title: "Timetable", description: "Check your teaching schedule.", href: "/dashboard/timetable", icon: "TT" },
          { title: "Assignments", description: "Manage student assignments.", href: "/dashboard/assignments", icon: "AS" },
          { title: "Student Overview", description: "View information about students.", href: "/dashboard/students", icon: "ST" },
          { title: "Notices", description: "View campus announcements.", href: "/dashboard/notices", icon: "NT" },
        ]
      : role === "admin"
      ? [
          { title: "User Management", description: "Manage student and faculty accounts.", href: "/dashboard/users", icon: "UM" },
          { title: "Course Management", description: "Create and manage campus courses.", href: "/dashboard/courses", icon: "CR" },
          { title: "Department Management", description: "Manage academic departments.", href: "/dashboard/departments", icon: "DP" },
          { title: "Timetable Management", description: "Manage class schedules.", href: "/dashboard/timetable", icon: "TT" },
          { title: "Attendance Overview", description: "Monitor campus attendance records.", href: "/dashboard/attendance", icon: "AT" },
          { title: "Assignment Management", description: "Manage academic assignments.", href: "/dashboard/assignments", icon: "AS" },
          { title: "Student Overview", description: "View student information and records.", href: "/dashboard/students", icon: "ST" },
          { title: "Faculty Management", description: "Manage faculty accounts.", href: "/dashboard/faculty", icon: "FC" },
          { title: "Academic Overview", description: "Monitor academic activities and performance.", href: "/dashboard/academic", icon: "AP" },
          { title: "Notices", description: "Manage campus announcements.", href: "/dashboard/notices", icon: "NT" },
        ]
      : [];

  const commonCards: DashboardCard[] = [
    { title: "Campus Events", description: "Explore upcoming events and activities.", href: "/dashboard/events", icon: "EV" },
    { title: "Notifications", description: "Stay updated with campus activities.", href: "/dashboard/notification", icon: "NO" },
    { title: "Campus", description: "Explore the campus map and facilities.", href: "/dashboard/campus", icon: "CM" },
  ];

  const cards = [...roleCards, ...commonCards];
  const firstName = user.full_name.trim().split(" ")[0];

  return (
    <div className="min-h-full bg-[#f5f1e8] p-4 md:p-7 lg:p-9">

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#315b48] bg-gradient-to-br from-[#173d32] via-[#245744] to-[#173d32] px-6 py-10 text-white shadow-[0_16px_45px_rgba(23,61,50,0.16)] md:px-10 md:py-14">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d7c18c]/40 bg-[#fffdf8]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#ead9aa]">
            <span className="h-2 w-2 rounded-full bg-[#d7bd77]" />
            {role.charAt(0).toUpperCase() + role.slice(1)} Portal
          </div>

          <p className="mt-7 text-sm font-medium tracking-wide text-[#d7c18c]">
            SMART CAMPUS MANAGEMENT SYSTEM
          </p>

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight md:text-5xl">
            Welcome back, {firstName}.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#e0e8df] md:text-base">
            Your campus activities, academic services and important updates
            are all available in one place.
          </p>

          <Link
            href="/dashboard/notification"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#c5a45c] px-6 py-3.5 text-sm font-bold text-[#173d32] shadow-md transition hover:-translate-y-0.5 hover:bg-[#d7bd77]"
          >
            View notifications
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[42px] border-white/[0.055]" />
        <div className="pointer-events-none absolute -bottom-48 right-36 h-80 w-80 rounded-full border-[42px] border-[#c5a45c]/10" />
        <div className="pointer-events-none absolute right-20 top-16 hidden h-28 w-28 rounded-full bg-[#c5a45c]/10 blur-2xl md:block" />
      </section>

      {/* Account information */}
      <section className="mt-9">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[2px] text-[#9a8047]">
            Your profile
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#173d32]">
            Account Overview
          </h2>
          <p className="mt-1 text-sm text-[#718078]">
            Your registered account information.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Full Name", value: user.full_name },
            { label: "Email Address", value: user.email },
            { label: "Account Role", value: user.role },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-[0_4px_18px_rgba(35,55,46,0.035)] transition hover:border-[#c5a45c]/60"
            >
              <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#9a8047]">
                {item.label}
              </p>
              <p className="mt-3 break-words text-base font-semibold capitalize text-[#245744]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Campus services */}
      <section className="mt-10 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#9a8047]">
              Explore
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#173d32]">
              Campus Services
            </h2>
            <p className="mt-1 text-sm text-[#718078]">
              Everything you need to manage your campus activities.
            </p>
          </div>

          <span className="rounded-full border border-[#e5e0d4] bg-[#fffdf8] px-4 py-2 text-xs font-semibold text-[#718078]">
            {cards.length} services
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group flex min-h-[180px] flex-col rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-[0_4px_18px_rgba(35,55,46,0.035)] transition duration-200 hover:-translate-y-1 hover:border-[#c5a45c] hover:shadow-[0_12px_30px_rgba(35,55,46,0.09)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#dce7dc] bg-[#e3ece3] text-sm font-extrabold tracking-wide text-[#245744] transition group-hover:border-[#c5a45c]/50 group-hover:bg-[#f2ead8] group-hover:text-[#80652f]">
                  {card.icon}
                </div>

                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e0d4] text-lg text-[#9a8047] transition group-hover:border-[#c5a45c] group-hover:bg-[#c5a45c] group-hover:text-[#173d32]">
                  →
                </span>
              </div>

              <h3 className="mt-5 font-bold text-[#245744] transition group-hover:text-[#9a8047]">
                {card.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#718078]">
                {card.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}


"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
}

interface NavItem {
  title: string;
  href: string;
  icon: string;
}

const navigation: Record<string, NavItem[]> = {
  student: [
    { title: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { title: "My Attendance", href: "/dashboard/attendance", icon: "attendance" },
    { title: "My Courses", href: "/dashboard/courses", icon: "book" },
    { title: "My Timetable", href: "/dashboard/timetable", icon: "calendar" },
    { title: "Assignments", href: "/dashboard/assignments", icon: "assignment" },
    { title: "Academic Performance", href: "/dashboard/performance", icon: "chart" },
    { title: "Notices", href: "/dashboard/notices", icon: "notice" },
    { title: "Events", href: "/dashboard/events", icon: "calendar" },
    { title: "Notifications", href: "/dashboard/notification", icon: "bell" },
    { title: "Campus", href: "/dashboard/campus", icon: "building" },
    { title: "My Profile", href: "/dashboard/profile", icon: "student" },
  ],
  faculty: [
    { title: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { title: "Attendance", href: "/dashboard/attendance", icon: "attendance" },
    { title: "My Courses", href: "/dashboard/courses", icon: "book" },
    { title: "Timetable", href: "/dashboard/timetable", icon: "calendar" },
    { title: "Assignments", href: "/dashboard/assignments", icon: "assignment" },
    { title: "Academic Performance", href: "/dashboard/performance", icon: "chart" },
    { title: "Notices", href: "/dashboard/notices", icon: "notice" },
    { title: "Events", href: "/dashboard/events", icon: "calendar" },
    { title: "Notifications", href: "/dashboard/notification", icon: "bell" },
    { title: "Campus", href: "/dashboard/campus", icon: "building" },
  ],
  admin: [
    { title: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { title: "User Management", href: "/dashboard/users", icon: "users" },
    { title: "Students", href: "/dashboard/students", icon: "student" },
    { title: "Faculty", href: "/dashboard/faculty", icon: "faculty" },
    { title: "Departments", href: "/dashboard/departments", icon: "building" },
    { title: "My Courses", href: "/dashboard/my-courses", icon: "book" },
    { title: "Browse Courses", href: "/dashboard/courses", icon: "book" },
    { title: "Timetable", href: "/dashboard/timetable", icon: "calendar" },
    { title: "Attendance", href: "/dashboard/attendance", icon: "attendance" },
    { title: "Assignments", href: "/dashboard/assignments", icon: "assignment" },
    { title: "Academic Overview", href: "/dashboard/academic", icon: "chart" },
    { title: "Notices", href: "/dashboard/notices", icon: "notice" },
    { title: "Events", href: "/dashboard/events", icon: "calendar" },
    { title: "Notifications", href: "/dashboard/notification", icon: "bell" },
    { title: "Campus", href: "/dashboard/campus", icon: "building" },
  ],
};

const iconPaths: Record<string, string> = {
  dashboard: "M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z",
  attendance: "M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z",
  calendar: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
  assignment: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
  chart: "M3 3v18h18 M18 17V9 M13 17V5 M8 17v-3",
  notice: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M23 11h-6",
  student: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2",
  faculty: "M12 3L2 8l10 5 10-5-10-5z M5 10.5V16c4 3 10 3 14 0v-5.5 M22 8v7",
  building: "M3 21h18 M5 21V7l8-4v18 M19 21V11l-6-4 M9 9v.01 M9 12v.01 M9 15v.01 M9 18v.01 M15 13v.01 M15 17v.01",
};

function NavIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path d={iconPaths[name] || iconPaths.dashboard} />
    </svg>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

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

  function handleLogout() {
    localStorage.removeItem("smart_campus_token");
    localStorage.removeItem("smart_campus_user");
    router.replace("/login");
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f1e8]">
        <p className="text-sm font-medium text-[#718078]">
          Loading your campus portal...
        </p>
      </div>
    );
  }

  const role = user.role.toLowerCase();
  const menu = navigation[role] ?? navigation.student;
  const pageTitle =
    menu.find((item) => item.href === pathname)?.title ?? "Campus Portal";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f5f1e8] md:flex">
      {menuOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#10291f]/60 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#173d32] text-white shadow-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c5a45c] text-xl font-extrabold text-[#173d32] shadow-lg">
            S
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">SmartCampus</h1>
            <p className="mt-0.5 text-[10px] font-semibold tracking-[2px] text-[#d7c18c]">
              MANAGEMENT SYSTEM
            </p>
          </div>
        </div>

        <div className="px-6 pb-3 pt-8">
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#a6b9a9]">
            Main Menu
          </p>
        </div>

        <nav className="sidebar-scrollbar flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {menu.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-[#c5a45c] text-[#173d32] shadow-lg shadow-black/10"
                    : "text-[#d5e0d6] hover:bg-white/10 hover:text-white"
                }`}
              >
                <NavIcon name={item.icon} />
                <span className="flex-1">{item.title}</span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#173d32]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c5a45c] text-sm font-bold text-[#173d32]">
              {user.full_name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.full_name}
              </p>
              <p className="mt-0.5 text-xs capitalize text-[#b7c8b9]">
                {role}
              </p>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2 text-[#c3d0c5] transition hover:bg-red-500/20 hover:text-red-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9" />
              </svg>
            </button>
          </div>
          <p className="mt-4 text-center text-[10px] text-[#a6b9a9]">
            Smart Campus Management System
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#e5e0d4] bg-[#fffdf8]/95 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-[#e5e0d4] p-2.5 text-[#245744] hover:bg-[#e8eee5] md:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9a8047]">
                {role} workspace
              </p>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[#173d32]">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/notification"
              title="Notifications"
              className="relative rounded-xl border border-[#e5e0d4] p-2.5 text-[#245744] transition hover:bg-[#e8eee5]"
            >
              <NavIcon name="bell" />
            </Link>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#20372e]">
                {user.full_name}
              </p>
              <p className="text-xs capitalize text-[#718078]">{role}</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6dfd4] bg-[#e8eee5] text-sm font-bold text-[#245744]">
              {user.full_name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="relative min-h-[calc(100vh-82px)] overflow-hidden">
          <div className="dashboard-pattern pointer-events-none absolute inset-0" />

          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
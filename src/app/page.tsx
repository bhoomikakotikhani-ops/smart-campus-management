
import Link from "next/link";

const features = [
  {
    icon: "▦",
    title: "Attendance Tracking",
    description: "Monitor attendance records and keep track of academic participation.",
  },
  {
    icon: "▤",
    title: "Course Management",
    description: "Access courses, academic resources and learning information.",
  },
  {
    icon: "◷",
    title: "Class Timetable",
    description: "Stay organised with class schedules and daily activities.",
  },
  {
    icon: "✎",
    title: "Assignments",
    description: "Keep academic tasks and assignment information in one place.",
  },
  {
    icon: "♧",
    title: "Campus Notices",
    description: "Stay informed about important announcements and updates.",
  },
  {
    icon: "◎",
    title: "Role-Based Portals",
    description: "Dedicated spaces for students, faculty and administrators.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden text-[#20372e]">

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between border-b border-[#e5e0d4] bg-[#fffdf8]/90 px-6 py-5 backdrop-blur-md md:px-16">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#245744] text-xl font-bold text-white">
            S
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#173d32]">
              SmartCampus
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b8656]">
              Campus Management
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-5">
          <a
            href="#features"
            className="hidden text-sm font-medium text-[#52675b] transition hover:text-[#245744] sm:block"
          >
            Features
          </a>
          <Link
            href="/login"
            className="rounded-xl bg-[#245744] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#194432]"
          >
            Login →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-6 py-20 md:px-16 md:py-28">
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-[#dce8d9]/70 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-[#eadfc6]/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d8dfd3] bg-[#e8eee5] px-4 py-2 text-xs font-semibold tracking-wide text-[#32634a]">
              <span className="h-2 w-2 rounded-full bg-[#b4944e]" />
              A smarter way to manage campus life
            </div>

            <h2 className="mt-8 max-w-2xl text-4xl font-bold leading-[1.15] tracking-tight text-[#173d32] md:text-6xl">
              Your campus.
              <br />
              <span className="font-serif italic font-medium text-[#9a8047]">
                Connected.
              </span>{" "}
              Your future.
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#65746b] md:text-lg">
              One digital destination for students, faculty and administrators
              to manage courses, attendance, assignments and campus activities.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="rounded-xl bg-[#245744] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#245744]/15 transition hover:-translate-y-0.5 hover:bg-[#194432]"
              >
                Get Started <span className="ml-2">→</span>
              </Link>

              <a
                href="#features"
                className="rounded-xl border border-[#cfd9cf] bg-[#fffdf8]/80 px-7 py-4 text-sm font-semibold text-[#245744] transition hover:bg-[#e8eee5]"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-7 border-t border-[#dfded2] pt-7">
              <div>
                <p className="text-sm font-bold text-[#245744]">Students</p>
                <p className="mt-1 text-xs text-[#7a887f]">Academic access</p>
              </div>
              <div className="h-9 w-px bg-[#dedacc]" />
              <div>
                <p className="text-sm font-bold text-[#245744]">Faculty</p>
                <p className="mt-1 text-xs text-[#7a887f]">Teaching tools</p>
              </div>
              <div className="h-9 w-px bg-[#dedacc]" />
              <div>
                <p className="text-sm font-bold text-[#245744]">Admin</p>
                <p className="mt-1 text-xs text-[#7a887f]">Campus control</p>
              </div>
            </div>
          </div>

          {/* Decorative campus illustration */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-5 -top-5 h-full w-full rounded-[2rem] border border-[#c5a45c]/40" />

            <div className="relative overflow-hidden rounded-[2rem] bg-[#173d32] p-7 shadow-2xl shadow-[#173d32]/20 md:p-9">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d7c18c]">
                  Welcome to campus
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-[#e5e9dc]">
                  SmartCampus
                </span>
              </div>

              <div className="relative mt-8 overflow-hidden rounded-2xl bg-[#dce8d9] p-5">
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[#a9c0a2]" />
                <div className="relative mx-auto flex h-60 max-w-sm items-end justify-center">
                  <div className="absolute bottom-0 left-3 h-28 w-12 rounded-t-full bg-[#759b78]" />
                  <div className="absolute bottom-0 right-3 h-36 w-14 rounded-t-full bg-[#759b78]" />
                  <div className="relative z-10 w-64">
                    <div className="mx-auto h-12 w-40 rounded-t-full bg-[#b58f53]" />
                    <div className="h-32 border-x-8 border-t-8 border-[#e9d7b0] bg-[#f8f0dc]">
                      <div className="flex h-full items-end justify-center gap-4 px-4">
                        <div className="h-16 w-10 rounded-t-full bg-[#557c62]" />
                        <div className="h-20 w-12 rounded-t-full bg-[#557c62]" />
                        <div className="h-16 w-10 rounded-t-full bg-[#557c62]" />
                      </div>
                    </div>
                    <div className="h-3 bg-[#b58f53]" />
                    <div className="mx-auto h-7 w-48 bg-[#e9d7b0]" />
                  </div>
                </div>
                <p className="relative mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#345b43]">
                  Learning · Community · Growth
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-2xl font-bold text-white">01</p>
                  <p className="mt-1 text-xs text-[#c7d6c9]">One connected campus</p>
                </div>
                <div className="rounded-xl bg-[#c5a45c] p-4">
                  <p className="text-2xl font-bold text-[#173d32]">All</p>
                  <p className="mt-1 text-xs text-[#173d32]/80">Your services together</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-[#e4dfd3] bg-[#fffdf8]/80 px-6 py-20 md:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9a8047]">
              Everything in one place
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#173d32] md:text-4xl">
              Designed for a connected campus
            </h2>
            <p className="mt-4 leading-7 text-[#718078]">
              Essential digital tools that bring everyday academic and campus
              activities together.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-[#e5e0d4] bg-[#f8f6ef] p-7 transition duration-200 hover:-translate-y-1 hover:border-[#b9cbbb] hover:bg-white hover:shadow-xl hover:shadow-[#173d32]/5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e3ece3] text-2xl font-semibold text-[#245744] transition group-hover:bg-[#245744] group-hover:text-white">
                  {feature.icon}
                </div>
                <p className="mt-6 text-xs font-semibold tracking-widest text-[#a18b57]">
                  0{index + 1}
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#20372e]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#718078]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-6 py-20 md:px-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-3xl bg-[#245744] p-8 text-white shadow-xl shadow-[#245744]/15 md:flex-row md:items-center md:p-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d8c28c]">
              Your campus, simplified
            </p>
            <h2 className="mt-3 text-2xl font-bold md:text-3xl">
              Ready to get started?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
              Access your personalised campus portal and bring your academic
              activities together.
            </p>
          </div>
          <Link
            href="/login"
            className="shrink-0 rounded-xl bg-[#e4d2a5] px-7 py-4 text-sm font-bold text-[#173d32] transition hover:bg-white"
          >
            Enter Your Portal →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5e0d4] bg-[#173d32] px-6 py-9 text-center text-sm text-[#e4e9df]">
        <p className="font-semibold">SmartCampus Management System</p>
        <p className="mt-2 text-xs text-[#c5d0c4]">
          Academic Project · A connected campus experience
        </p>
      </footer>
    </main>
  );
}


"use client";

const facilities = [
  {
    name: "Academic Spaces",
    description: "Learning, classrooms and academic activities",
    type: "academic",
    color: "from-emerald-100 to-green-200",
  },
  {
    name: "Library",
    description: "A space for reading, learning and research",
    type: "library",
    color: "from-amber-100 to-orange-200",
  },
  {
    name: "Sports & Recreation",
    description: "Sports, fitness and outdoor activities",
    type: "sports",
    color: "from-teal-100 to-emerald-200",
  },
  {
    name: "Campus Community",
    description: "Spaces for student activities and interaction",
    type: "community",
    color: "from-yellow-100 to-amber-200",
  },
];

const locations = [
  { name: "Main Building", x: 49, y: 43 },
  { name: "Academic Block", x: 24, y: 25 },
  { name: "Library", x: 74, y: 24 },
  { name: "Hostel Area", x: 22, y: 72 },
  { name: "Sports Area", x: 77, y: 73 },
];

function FacilityArtwork({ type }: { type: string }) {
  return (
    <div className="relative flex h-36 items-center justify-center overflow-hidden">
      <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/30" />
      <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-white/30" />

      {type === "academic" && (
        <svg viewBox="0 0 180 110" className="relative h-28 w-full">
          <path d="M18 96h144" stroke="#47765b" strokeWidth="4" />
          <path d="M32 43 90 15l58 28" fill="#fffdf8" stroke="#47765b" strokeWidth="3" />
          <rect x="38" y="43" width="104" height="52" rx="2" fill="#fffdf8" stroke="#47765b" strokeWidth="3" />
          {[49, 75, 101, 127].map((x) => (
            <g key={x}>
              <rect x={x} y="53" width="13" height="17" rx="2" fill="#b8d4bd" />
              <rect x={x} y="77" width="13" height="18" fill="#d5b879" />
            </g>
          ))}
          <path d="M81 95V78h18v17" fill="#47765b" />
        </svg>
      )}

      {type === "library" && (
        <svg viewBox="0 0 180 110" className="relative h-28 w-full">
          <rect x="34" y="19" width="112" height="76" rx="5" fill="#fffdf8" stroke="#a87935" strokeWidth="3" />
          {[43, 67, 91, 115].map((x, i) => (
            <g key={x}>
              <rect x={x} y="29" width="18" height="56" rx="2" fill={["#47765b", "#d5a34f", "#648caa", "#b66b48"][i]} />
              <path d={`M${x + 4} 40h10M${x + 4} 51h10M${x + 4} 62h10`} stroke="#fffdf8" strokeWidth="2" />
            </g>
          ))}
          <path d="M27 96h126" stroke="#a87935" strokeWidth="4" />
        </svg>
      )}

      {type === "sports" && (
        <svg viewBox="0 0 180 110" className="relative h-28 w-full">
          <rect x="20" y="17" width="140" height="77" rx="35" fill="#39845c" stroke="#fffdf8" strokeWidth="3" />
          <rect x="35" y="29" width="110" height="53" rx="24" fill="none" stroke="#fffdf8" strokeWidth="2" />
          <path d="M90 18v77M90 29a25 25 0 0 1 0 53M90 29a25 25 0 0 0 0 53" fill="none" stroke="#fffdf8" strokeWidth="2" />
          <circle cx="90" cy="55" r="3" fill="#fffdf8" />
        </svg>
      )}

      {type === "community" && (
        <svg viewBox="0 0 180 110" className="relative h-28 w-full">
          <circle cx="90" cy="32" r="15" fill="#d5a34f" />
          <circle cx="51" cy="45" r="12" fill="#47765b" />
          <circle cx="129" cy="45" r="12" fill="#648caa" />
          <path d="M62 91c0-24 12-36 28-36s28 12 28 36" fill="#47765b" />
          <path d="M20 91c0-19 10-30 24-30 9 0 17 5 21 14M160 91c0-19-10-30-24-30-9 0-17 5-21 14" fill="none" stroke="#648caa" strokeWidth="9" strokeLinecap="round" />
          <path d="M66 93h48" stroke="#fffdf8" strokeWidth="3" />
        </svg>
      )}
    </div>
  );
}

export default function CampusPage() {
  return (
    <main className="min-h-screen bg-transparent p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* University welcome banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#173d32] shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-r from-[#173d32] via-[#245744] to-[#47765b]" />
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-8 -top-20 h-72 w-72 rounded-full border border-white/10" />

          <div className="relative grid items-center gap-5 px-7 py-10 md:grid-cols-2 md:px-12 md:py-14">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#d9bd7b]">
                Welcome to
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight text-white md:text-5xl">
                Sharnbasva University
              </h1>
              <p className="mt-3 text-lg text-[#e4e9df]">
                Kalaburagi, Karnataka
              </p>
              <div className="mt-6 h-1 w-24 rounded-full bg-[#c5a45c]" />
              <p className="mt-5 text-sm tracking-wide text-[#e4e9df]">
                LEARN <span className="px-2 text-[#d9bd7b]">•</span>
                INNOVATE <span className="px-2 text-[#d9bd7b]">•</span>
                EXCEL
              </p>
            </div>

            <div className="hidden md:block">
              <svg viewBox="0 0 520 250" className="w-full">
                <path d="M15 220h490" stroke="#d9bd7b" strokeWidth="3" />
                <path d="M75 220V100l185-75 185 75v120" fill="#f5f1e8" stroke="#d9bd7b" strokeWidth="3" />
                <path d="M55 100h410" stroke="#d9bd7b" strokeWidth="5" />
                <rect x="110" y="105" width="300" height="115" fill="#fffdf8" />
                <rect x="225" y="140" width="70" height="80" fill="#47765b" />
                {[130, 180, 320, 370].map((x) => (
                  <g key={x}>
                    <rect x={x} y="125" width="27" height="40" fill="#b9d5c4" />
                    <rect x={x} y="180" width="27" height="26" fill="#b9d5c4" />
                  </g>
                ))}
                <path d="M245 25h30v-16h-30z" fill="#d9bd7b" />
                <path d="M20 220c10-48 32-58 52-5M450 220c10-48 32-58 52-5" fill="#47765b" stroke="#d9bd7b" strokeWidth="2" />
                <path d="M0 220h520" stroke="#d9bd7b" strokeWidth="3" />
              </svg>
              <p className="text-center text-xs text-white/60">
                Illustrative university artwork
              </p>
            </div>
          </div>
        </section>

        {/* Campus map and highlights */}
        <section className="grid gap-5 xl:grid-cols-5">

          <div className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm xl:col-span-3">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#a8894e]">
                  Explore the grounds
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#20372e]">
                  Campus Map
                </h2>
              </div>
              <span className="rounded-full bg-[#e8eee5] px-3 py-2 text-xs font-semibold text-[#245744]">
                Illustrative map
              </span>
            </div>

            <div className="relative min-h-[350px] overflow-hidden rounded-xl border border-[#d9e5d8] bg-[#e8f0df]">
              <svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
                <rect width="600" height="360" fill="#e8f0df" />
                <path d="M-30 105 630 290M120 -30 390 390M-20 310 620 45" stroke="#d0d8c3" strokeWidth="34" />
                <path d="M-30 105 630 290M120 -30 390 390M-20 310 620 45" stroke="#fffdf8" strokeWidth="23" />
                <path d="M-30 105 630 290M120 -30 390 390M-20 310 620 45" stroke="#c6c8b6" strokeWidth="1.5" strokeDasharray="8 9" />
                {[
                  [55, 35, 105, 55], [215, 30, 105, 58], [420, 38, 110, 65],
                  [35, 185, 120, 60], [235, 175, 135, 85], [445, 190, 105, 65],
                  [85, 280, 115, 45], [380, 290, 130, 42],
                ].map(([x, y, w, h], i) => (
                  <g key={i}>
                    <rect x={x} y={y} width={w} height={h} rx="7" fill={i % 2 ? "#d6bd91" : "#b8cda9"} stroke="#fffdf8" strokeWidth="4" />
                    <rect x={x + 12} y={y + 10} width={w - 24} height={h - 20} rx="3" fill={i % 2 ? "#e9d8b8" : "#d9e6d0"} />
                  </g>
                ))}
                {[
                  [175, 130], [405, 125], [180, 250], [520, 125],
                  [520, 275], [75, 145], [335, 90], [315, 320],
                ].map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r="13" fill="#83a97c" />
                    <circle cx={x - 4} cy={y - 4} r="4" fill="#dce9d1" />
                  </g>
                ))}
                <circle cx="300" cy="180" r="44" fill="#d9bd7b" opacity=".8" />
                <circle cx="300" cy="180" r="29" fill="#fffdf8" />
                <path d="M300 155v50M275 180h50" stroke="#47765b" strokeWidth="3" />
              </svg>

              {locations.map((location) => (
                <div
                  key={location.name}
                  className="absolute z-10"
                  style={{
                    left: `${location.x}%`,
                    top: `${location.y}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div className="whitespace-nowrap rounded-lg border border-white/80 bg-[#173d32]/95 px-2.5 py-1.5 text-[10px] font-semibold text-white shadow-lg md:text-xs">
                    <span className="mr-1 text-[#e4c67e]">●</span>
                    {location.name}
                  </div>
                </div>
              ))}

              <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-2 text-[10px] text-[#718078] shadow">
                Conceptual layout - not a navigational map
              </div>
              <div className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-[#245744] shadow">
                N ↑
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm xl:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#a8894e]">
              Discover the campus
            </p>
            <h2 className="mb-5 mt-1 text-xl font-bold text-[#20372e]">
              Campus Highlights
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {facilities.map((facility) => (
                <article
                  key={facility.name}
                  className="overflow-hidden rounded-xl border border-[#e5e0d4] bg-white transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className={`bg-gradient-to-br ${facility.color}`}>
                    <FacilityArtwork type={facility.type} />
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-bold text-[#20372e]">
                      {facility.name}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#718078]">
                      {facility.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Campus information */}
        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8eee5] text-[#245744]">
              <span className="text-xl">01</span>
            </div>
            <h3 className="font-bold text-[#20372e]">Explore</h3>
            <p className="mt-2 text-sm leading-6 text-[#718078]">
              Discover the different areas and facilities represented in the campus layout.
            </p>
          </article>

          <article className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4ead5] text-[#9b783b]">
              <span className="text-xl">02</span>
            </div>
            <h3 className="font-bold text-[#20372e]">Learn</h3>
            <p className="mt-2 text-sm leading-6 text-[#718078]">
              Find out about the learning spaces and student facilities on campus.
            </p>
          </article>

          <article className="rounded-2xl border border-[#e5e0d4] bg-[#fffdf8] p-5 shadow-sm">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcebe7] text-[#245744]">
              <span className="text-xl">03</span>
            </div>
            <h3 className="font-bold text-[#20372e]">Connect</h3>
            <p className="mt-2 text-sm leading-6 text-[#718078]">
              Stay connected with university activities, events and announcements.
            </p>
          </article>
        </section>

        <p className="pb-3 text-center text-xs text-[#718078]">
          Sharnbasva University · Kalaburagi, Karnataka
        </p>
      </div>
    </main>
  );
}


import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });
  console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log(
  "Supabase Key exists:",
  !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);
  console.log("===== SUPABASE DEBUG =====");
console.log("Working directory:", process.cwd());
console.log("Supabase URL exists:", !!process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log("Supabase key exists:", !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
console.log("==========================");
console.log("RUNTIME URL:", process.env.NEXT_PUBLIC_SUPABASE_URL ? "LOADED" : "MISSING");

console.log(
  "RUNTIME KEY LENGTH:",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.length ?? "UNDEFINED"
);  
const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );

          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        },
      },
    }
  );

  await supabase.auth.getClaims();

  return supabaseResponse;
}

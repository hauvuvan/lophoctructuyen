import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Verify caller is teacher via user_metadata (avoids RLS recursion on profiles)
  if (user.user_metadata?.role !== "teacher") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

  // Use service role to look up auth user by email
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return NextResponse.json({ error: "Server config error" }, { status: 500 });

  const admin = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey);
  const { data: { users } } = await admin.auth.admin.listUsers();
  const found = users.find((u) => u.email === email);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const foundRole = found.user_metadata?.role as string | undefined;
  if (foundRole !== "student") return NextResponse.json({ error: "User is not a student" }, { status: 400 });
  const foundName = (found.user_metadata?.name as string | undefined) ?? found.email ?? "—";

  return NextResponse.json({ studentId: found.id, name: foundName });
}

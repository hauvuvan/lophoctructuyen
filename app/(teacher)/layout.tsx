import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import TeacherNav from "@/components/layout/TeacherNav";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Role check from user_metadata (fast, no RLS dependency)
  if (user.user_metadata?.role !== "teacher") redirect("/dashboard");

  const { data: profile } = await supabase
    .from("profiles").select("name").eq("id", user.id).single();
  const userName = profile?.name ?? (user.user_metadata?.name as string | undefined) ?? user.email ?? "";

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <TeacherNav userName={userName} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">{children}</main>
    </div>
  );
}

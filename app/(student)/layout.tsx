import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import StudentNav from "@/components/layout/StudentNav";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("name").eq("id", user.id).single();
  const role = user.user_metadata?.role as string | undefined;
  const userName = profile?.name ?? (user.user_metadata?.name as string | undefined) ?? user.email ?? "";

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <StudentNav
        userName={userName}
        userRole={role ?? "student"}
      />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">{children}</main>
    </div>
  );
}

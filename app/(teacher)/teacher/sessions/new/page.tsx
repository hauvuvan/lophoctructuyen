import { createClient } from "@/lib/supabase/server";
import CreateSessionForm from "./CreateSessionForm";

export default async function NewSessionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: exams }, { data: classes }] = await Promise.all([
    supabase.from("exams").select("id, title, subject").eq("teacher_id", user!.id).eq("is_active", true),
    supabase.from("classes").select("id, name").eq("teacher_id", user!.id),
  ]);

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-[32px] font-[600] text-[#1c1c1c] mb-8"
        style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>Tạo bài kiểm tra</h1>
      <CreateSessionForm exams={exams ?? []} classes={classes ?? []} />
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

function classCode(id: string) {
  return id.replace(/-/g, "").substring(0, 6).toUpperCase();
}

export default async function TeacherClasses() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: classes } = await supabase
    .from("classes")
    .select("id, name, description, created_at, class_students(count)")
    .eq("teacher_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[28px] font-[600] text-[#1c1c1c]"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>Lớp học</h1>
        <Link href="/teacher/classes/new"
          className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[13px] font-[600] rounded-full px-4 py-2 hover:bg-black transition-colors">
          + Tạo lớp mới
        </Link>
      </div>

      {(!classes || classes.length === 0) ? (
        <div className="text-center py-20 text-[#6e6e6e] text-[14px]">Chưa có lớp học nào.</div>
      ) : (
        <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white">
          {classes.map((cls, i) => {
            const count = (cls.class_students as unknown as { count: number }[])?.[0]?.count ?? 0;
            return (
              <Link key={cls.id} href={`/teacher/classes/${cls.id}`}
                className={`flex items-center gap-4 px-5 py-4 hover:bg-[#fafafa] transition-colors ${i > 0 ? "border-t border-[#f1f1f1]" : ""}`}>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-[600] text-[#1c1c1c]">{cls.name}</p>
                  {cls.description && (
                    <p className="text-[12px] text-[#6e6e6e] mt-0.5 truncate">{cls.description}</p>
                  )}
                </div>
                <span className="text-[11px] font-[700] text-[#6e6e6e] tracking-widest shrink-0">
                  {classCode(cls.id)}
                </span>
                <span className="text-[12px] text-[#6e6e6e] shrink-0 w-20 text-right">
                  {count} học sinh
                </span>
                <span className="text-[#6e6e6e] text-[13px]">→</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

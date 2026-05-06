import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AddStudentForm from "./AddStudentForm";
import RemoveStudentButton from "./RemoveStudentButton";
import DeleteClassButton from "./DeleteClassButton";
import EditClassForm from "./EditClassForm";
import CopyCodeButton from "./CopyCodeButton";
import ApproveStudentButton from "./ApproveStudentButton";

function classCode(id: string) {
  return id.replace(/-/g, "").substring(0, 6).toUpperCase();
}

export default async function ClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: cls } = await supabase
    .from("classes").select("*").eq("id", id).eq("teacher_id", user!.id).single();
  if (!cls) redirect("/teacher/classes");

  const { data: members } = await supabase
    .from("class_students")
    .select("student_id, status, profiles!student_id(name)")
    .eq("class_id", id);

  const pendingStudents = members?.filter(m => m.status === 'pending').map((m) => {
    const p = m.profiles as unknown as { name: string } | null;
    return { id: m.student_id, name: p?.name ?? "—" };
  }) ?? [];

  const approvedStudents = members?.filter(m => m.status === 'approved' || m.status === null).map((m) => {
    const p = m.profiles as unknown as { name: string } | null;
    return { id: m.student_id, name: p?.name ?? "—" };
  }) ?? [];

  const code = classCode(id);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-5">
        <Link href="/teacher/classes" className="text-[13px] text-[#6e6e6e] hover:text-[#1c1c1c]">← Lớp học</Link>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-[600] text-[#1c1c1c]"
            style={{ fontFamily: "var(--font-bricolage)" }}>{cls.name}</h1>
          {cls.description && <p className="text-[13px] text-[#6e6e6e] mt-0.5">{cls.description}</p>}
        </div>
        <div className="flex items-center gap-4 mt-1">
          <EditClassForm id={id} name={cls.name} description={cls.description} />
          <DeleteClassButton id={id} name={cls.name} />
        </div>
      </div>

      {/* Mã lớp — inline, không card nặng */}
      <div className="flex items-center justify-between px-4 py-3 border border-[#ecebe8] rounded-[12px] bg-white mb-6">
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider">Mã lớp</span>
          <span className="text-[20px] font-[700] text-[#1c1c1c] tracking-[0.15em]"
            style={{ fontFamily: "var(--font-bricolage)" }}>{code}</span>
        </div>
        <CopyCodeButton code={code} />
      </div>

      {/* Thêm học sinh */}
      <div className="mb-5">
        <p className="text-[13px] font-[600] text-[#1c1c1c] mb-2">Thêm học sinh qua email</p>
        <AddStudentForm classId={id} />
      </div>

      {/* Hàng chờ duyệt */}
      {pendingStudents.length > 0 && (
        <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white mb-6">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#ecebe8] bg-[#fff8e6]">
            <h2 className="text-[14px] font-[600] text-[#b38000]">Hàng chờ duyệt</h2>
            <span className="text-[12px] text-[#b38000]">{pendingStudents.length} học sinh</span>
          </div>
          {pendingStudents.map((s, i) => (
            <div key={s.id}
              className={`flex items-center justify-between px-5 py-3 hover:bg-[#fafafa] transition-colors ${i > 0 ? "border-t border-[#f1f1f1]" : ""}`}>
              <span className="text-[14px] font-[500] text-[#1c1c1c]">{s.name}</span>
              <div className="flex items-center gap-4">
                <ApproveStudentButton classId={id} studentId={s.id} studentName={s.name} />
                <RemoveStudentButton classId={id} studentId={s.id} studentName={s.name} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Danh sách học sinh */}
      <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#ecebe8]">
          <h2 className="text-[14px] font-[600] text-[#1c1c1c]">Danh sách học sinh</h2>
          <span className="text-[12px] text-[#6e6e6e]">{approvedStudents.length} học sinh</span>
        </div>

        {approvedStudents.length === 0 ? (
          <div className="px-5 py-10 text-center text-[13px] text-[#6e6e6e]">
            Chưa có học sinh nào trong lớp.
          </div>
        ) : (
          approvedStudents.map((s, i) => (
            <div key={s.id}
              className={`flex items-center justify-between px-5 py-3 hover:bg-[#fafafa] transition-colors ${i > 0 ? "border-t border-[#f1f1f1]" : ""}`}>
              <span className="text-[14px] font-[500] text-[#1c1c1c]">{s.name}</span>
              <RemoveStudentButton classId={id} studentId={s.id} studentName={s.name} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

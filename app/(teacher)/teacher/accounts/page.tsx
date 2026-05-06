import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import DeleteAccountButton from "./DeleteAccountButton";
import CleanupButton from "./CleanupButton";

const AUTO_DELETE_DAYS = 3;

function roleBadge(role: string) {
  if (role === "teacher")
    return <span className="text-[10px] font-[700] tracking-wide px-2 py-0.5 rounded-full bg-[#1c1c1c] text-white">GV</span>;
  return <span className="text-[10px] font-[700] tracking-wide px-2 py-0.5 rounded-full bg-[#f1f1f1] text-[#6e6e6e]">HS</span>;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function daysSince(iso: string) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export default async function AccountsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.role !== "teacher") redirect("/dashboard");

  const admin = createAdminClient();

  const { data: { users } } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const { data: profiles } = await admin.from("profiles").select("id, name, role, created_at");
  const { data: classStudents } = await admin.from("class_students").select("student_id, status");

  const profileMap = new Map(
    (profiles ?? []).map((p: { id: string; name: string; role: string; created_at: string }) => [p.id, p])
  );

  const classCountMap = new Map<string, number>();
  for (const cs of classStudents ?? []) {
    classCountMap.set(cs.student_id, (classCountMap.get(cs.student_id) ?? 0) + 1);
  }

  const cutoff = Date.now() - AUTO_DELETE_DAYS * 24 * 60 * 60 * 1000;

  const accounts = users
    .map((u) => {
      const profile = profileMap.get(u.id);
      const role: string = profile?.role ?? u.user_metadata?.role ?? "student";
      const createdAt: string = profile?.created_at ?? u.created_at;
      const classCount = classCountMap.get(u.id) ?? 0;
      const pendingDelete =
        role === "student" &&
        classCount === 0 &&
        new Date(createdAt).getTime() < cutoff;

      return {
        id: u.id,
        email: u.email ?? "",
        name: profile?.name ?? u.user_metadata?.name ?? u.email ?? "",
        role,
        createdAt,
        classCount,
        pendingDelete,
        isSelf: u.id === user.id,
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const pendingCount = accounts.filter((a) => a.pendingDelete).length;
  const studentCount = accounts.filter((a) => a.role === "student").length;
  const teacherCount = accounts.filter((a) => a.role === "teacher").length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1
            className="text-[28px] font-[600] text-[#1c1c1c]"
            style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}
          >
            Quản lý tài khoản
          </h1>
          <p className="text-[13px] text-[#6e6e6e] mt-0.5">
            {accounts.length} tài khoản — {teacherCount} giáo viên, {studentCount} học sinh
          </p>
        </div>
      </div>

      {/* Auto-delete settings box */}
      <div className="border border-[#ecebe8] rounded-[16px] bg-white p-5 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[13px] font-[600] text-[#1c1c1c] mb-1">
              Tự động dọn dẹp tài khoản
            </p>
            <p className="text-[12px] text-[#6e6e6e] max-w-lg">
              Tài khoản học sinh đăng ký quá{" "}
              <span className="font-[600] text-[#1c1c1c]">{AUTO_DELETE_DAYS} ngày</span> mà chưa
              tham gia lớp học nào sẽ được đánh dấu{" "}
              <span className="text-[#ff4000] font-[600]">cần xoá</span>. Nhấn{" "}
              <strong>Dọn dẹp ngay</strong> để xoá toàn bộ.
            </p>
          </div>
          <CleanupButton days={AUTO_DELETE_DAYS} count={pendingCount} />
        </div>

        {pendingCount > 0 && (
          <div className="mt-3 text-[11px] text-[#ff4000] font-[500]">
            {pendingCount} tài khoản sẽ bị xoá (được đánh dấu màu đỏ bên dưới)
          </div>
        )}
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white mb-6">
        {[
          { label: "Tổng tài khoản", value: accounts.length },
          { label: "Học sinh", value: studentCount },
          { label: "Cần dọn dẹp", value: pendingCount, warn: pendingCount > 0 },
        ].map((s, i) => (
          <div
            key={s.label}
            className={`p-4 ${i < 2 ? "border-r border-[#ecebe8]" : ""}`}
          >
            <p
              className={`text-[28px] font-[600] leading-none mb-1 ${s.warn ? "text-[#ff4000]" : "text-[#1c1c1c]"}`}
              style={{ fontFamily: "var(--font-bricolage)" }}
            >
              {s.value}
            </p>
            <p className="text-[11px] text-[#6e6e6e] font-[500]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_1fr_80px_80px_80px_60px] px-5 py-2.5 border-b border-[#f1f1f1] bg-[#fafafa]">
          {["Tên", "Email", "Vai trò", "Ngày đăng ký", "Lớp học", ""].map((h) => (
            <span key={h} className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wide">
              {h}
            </span>
          ))}
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-16 text-[#6e6e6e] text-[13px]">Chưa có tài khoản nào.</div>
        ) : (
          accounts.map((acc, i) => (
            <div
              key={acc.id}
              className={`grid grid-cols-[1fr_1fr_80px_80px_80px_60px] items-center px-5 py-3.5 ${
                i > 0 ? "border-t border-[#f1f1f1]" : ""
              } ${acc.pendingDelete ? "bg-red-50" : "hover:bg-[#fafafa]"} transition-colors`}
            >
              {/* Tên */}
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[13px] font-[500] text-[#1c1c1c] truncate">{acc.name}</span>
                {acc.isSelf && (
                  <span className="text-[10px] text-[#6e6e6e] shrink-0">(bạn)</span>
                )}
                {acc.pendingDelete && (
                  <span className="text-[10px] font-[600] text-[#ff4000] shrink-0">● xoá</span>
                )}
              </div>

              {/* Email */}
              <span className="text-[12px] text-[#6e6e6e] truncate">{acc.email}</span>

              {/* Vai trò */}
              <span>{roleBadge(acc.role)}</span>

              {/* Ngày đăng ký */}
              <div>
                <span className="text-[12px] text-[#6e6e6e]">{formatDate(acc.createdAt)}</span>
                <br />
                <span className="text-[10px] text-[#aaa]">{daysSince(acc.createdAt)} ngày trước</span>
              </div>

              {/* Lớp học */}
              <span
                className={`text-[12px] font-[500] ${
                  acc.role === "student" && acc.classCount === 0 ? "text-[#ff4000]" : "text-[#6e6e6e]"
                }`}
              >
                {acc.role === "teacher" ? "—" : acc.classCount === 0 ? "Chưa có" : `${acc.classCount} lớp`}
              </span>

              {/* Actions */}
              <div className="flex justify-end">
                {!acc.isSelf && (
                  <DeleteAccountButton id={acc.id} name={acc.name} />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

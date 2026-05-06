/**
 * Seed script — chạy bằng: node scripts/seed.mjs
 * Tạo dữ liệu mẫu: 2 học sinh, 1 lớp, 2 đề thi với 3 loại câu hỏi
 */

const SUPABASE_URL = "https://lpcgosokbbsfmvxquoxn.supabase.co";
const SERVICE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxwY2dvc29rYmJzZm12eHF1b3huIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODAzNzQ0MywiZXhwIjoyMDkzNjEzNDQzfQ.MhsboACTsxW_QsDpUHebLBBheiy4FUS3gT3sRR4js9k";

const headers = {
  "Content-Type": "application/json",
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  Prefer: "return=representation",
};

async function rest(method, path, body) {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  try { return { ok: res.ok, status: res.status, data: JSON.parse(text) }; }
  catch { return { ok: res.ok, status: res.status, data: text }; }
}

async function createAuthUser(email, password, name, role) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: { ...headers },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role },
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(`Tạo user ${email} lỗi: ${JSON.stringify(data)}`);
  return data.id;
}

// ─── TEACHER ID (đã tồn tại) ────────────────────────────────────────────────
const TEACHER_ID = "14c0abf7-27b3-4b38-84af-feb7467de3e8";

async function main() {
  console.log("🌱 Bắt đầu seed dữ liệu mẫu...\n");

  // ── 1. Tạo học sinh ──────────────────────────────────────────────────────
  console.log("👤 Tạo tài khoản học sinh...");

  let sv1Id, sv2Id;

  // Kiểm tra đã tồn tại chưa
  const { data: existingUsers } = await rest("GET", "/auth/v1/admin/users?page=1&per_page=50");
  const existingEmails = existingUsers?.users?.map((u) => u.email) ?? [];

  if (!existingEmails.includes("sv001@school.vn")) {
    sv1Id = await createAuthUser("sv001@school.vn", "123456", "Nguyễn Văn An", "student");
    console.log("  ✅ sv001@school.vn (id:", sv1Id, ")");
  } else {
    sv1Id = existingUsers.users.find((u) => u.email === "sv001@school.vn")?.id;
    console.log("  ⏭  sv001@school.vn đã tồn tại (id:", sv1Id, ")");
  }

  if (!existingEmails.includes("sv002@school.vn")) {
    sv2Id = await createAuthUser("sv002@school.vn", "123456", "Trần Thị Bình", "student");
    console.log("  ✅ sv002@school.vn (id:", sv2Id, ")");
  } else {
    sv2Id = existingUsers.users.find((u) => u.email === "sv002@school.vn")?.id;
    console.log("  ⏭  sv002@school.vn đã tồn tại (id:", sv2Id, ")");
  }

  // Đợi trigger tạo profile
  await new Promise((r) => setTimeout(r, 1500));

  // Đảm bảo profile tồn tại (upsert để an toàn)
  await rest("POST", "/rest/v1/profiles", [
    { id: sv1Id, name: "Nguyễn Văn An", role: "student" },
    { id: sv2Id, name: "Trần Thị Bình", role: "student" },
  ]).catch(() => {});
  // Dùng upsert riêng từng cái
  for (const p of [
    { id: sv1Id, name: "Nguyễn Văn An", role: "student" },
    { id: sv2Id, name: "Trần Thị Bình", role: "student" },
  ]) {
    await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
      method: "POST",
      headers: { ...headers, Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify(p),
    });
  }

  // ── 2. Tạo lớp học ──────────────────────────────────────────────────────
  console.log("\n🏫 Tạo lớp học...");

  const { data: existingClasses } = await rest("GET", "/rest/v1/classes?select=id,name");
  let classId;

  if (!existingClasses?.length) {
    const { data: cls, ok } = await rest("POST", "/rest/v1/classes", {
      name: "12A1",
      description: "Lớp chuyên Toán",
      teacher_id: TEACHER_ID,
    });
    if (!ok) throw new Error("Lỗi tạo lớp: " + JSON.stringify(cls));
    classId = cls[0].id;
    console.log("  ✅ Lớp 12A1 (id:", classId, ")");
  } else {
    classId = existingClasses[0].id;
    console.log("  ⏭  Lớp đã tồn tại:", existingClasses[0].name, "(id:", classId, ")");
  }

  // ── 3. Thêm học sinh vào lớp ─────────────────────────────────────────────
  console.log("\n🔗 Thêm học sinh vào lớp...");
  for (const studentId of [sv1Id, sv2Id]) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/class_students`, {
      method: "POST",
      headers: { ...headers, Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({ class_id: classId, student_id: studentId }),
    });
    console.log("  " + (r.ok ? "✅" : "⏭ ") + " student_id:", studentId);
  }

  // ── 4. Tạo đề thi mẫu 1 — Toán 12 (22 câu MC + 4 Đúng/Sai + 2 Điền số) ─
  console.log("\n📝 Tạo đề thi mẫu...");

  const { data: existingExams } = await rest("GET", "/rest/v1/exams?select=id,title");
  if (existingExams?.length > 0) {
    console.log("  ⏭  Đề thi đã tồn tại:", existingExams.map((e) => e.title).join(", "));
  } else {
    // Đề thi 1: Toán 12 (trắc nghiệm thuần - 18 câu MC + 4 đúng/sai + 2 điền số)
    const { data: exam1, ok: ok1 } = await rest("POST", "/rest/v1/exams", {
      title: "Khảo sát Thống kê GFPT 2018",
      subject: "Toán",
      pdf_file_id: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms", // Google Slides demo (công khai)
      solution_pdf_file_id: null,
      time_limit_minutes: 90,
      teacher_id: TEACHER_ID,
      is_active: true,
    });
    if (!ok1) throw new Error("Lỗi tạo đề 1: " + JSON.stringify(exam1));
    const exam1Id = exam1[0].id;
    console.log("  ✅ Đề 1:", exam1[0].title, "(id:", exam1Id, ")");

    // Questions đề 1
    // 18 câu MC + 4 Đúng/Sai + 2 Điền số = 22 câu hoặc 24 câu
    const mcAnswers = ["A","B","C","D","A","C","B","D","A","B","C","A","D","B","C","A","B","C"];
    const questions1 = [
      ...mcAnswers.map((ans, i) => ({
        exam_id: exam1Id, order_num: i + 1, type: "mc", answer_key: ans,
      })),
      // 4 câu Đúng/Sai (câu 19-22)
      { exam_id: exam1Id, order_num: 19, type: "true_false", answer_key: JSON.stringify([true, false, true, false]) },
      { exam_id: exam1Id, order_num: 20, type: "true_false", answer_key: JSON.stringify([false, true, true, false]) },
      { exam_id: exam1Id, order_num: 21, type: "true_false", answer_key: JSON.stringify([true, true, false, true]) },
      { exam_id: exam1Id, order_num: 22, type: "true_false", answer_key: JSON.stringify([false, false, true, true]) },
      // 2 câu Điền số (câu 23-24)
      { exam_id: exam1Id, order_num: 23, type: "fill_number", answer_key: "3" },
      { exam_id: exam1Id, order_num: 24, type: "fill_number", answer_key: "1.5" },
    ];

    const { ok: qOk1, data: qData1 } = await rest("POST", "/rest/v1/questions", questions1);
    if (!qOk1) throw new Error("Lỗi tạo câu hỏi đề 1: " + JSON.stringify(qData1));
    console.log("  ✅ Đã tạo", questions1.length, "câu hỏi cho đề 1");

    // Đề thi 2: Vật lý (15 câu MC)
    const { data: exam2, ok: ok2 } = await rest("POST", "/rest/v1/exams", {
      title: "Kiểm tra Vật Lý HK1 2025",
      subject: "Vật lý",
      pdf_file_id: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms",
      solution_pdf_file_id: null,
      time_limit_minutes: 50,
      teacher_id: TEACHER_ID,
      is_active: true,
    });
    if (!ok2) throw new Error("Lỗi tạo đề 2: " + JSON.stringify(exam2));
    const exam2Id = exam2[0].id;
    console.log("  ✅ Đề 2:", exam2[0].title, "(id:", exam2Id, ")");

    const mcAnswers2 = ["B","A","D","C","B","A","D","B","C","A","D","C","B","A","D"];
    const questions2 = mcAnswers2.map((ans, i) => ({
      exam_id: exam2Id, order_num: i + 1, type: "mc", answer_key: ans,
    }));
    const { ok: qOk2, data: qData2 } = await rest("POST", "/rest/v1/questions", questions2);
    if (!qOk2) throw new Error("Lỗi tạo câu hỏi đề 2: " + JSON.stringify(qData2));
    console.log("  ✅ Đã tạo", questions2.length, "câu hỏi cho đề 2");

    // ── 5. Tạo quiz session ────────────────────────────────────────────────
    console.log("\n📋 Tạo bài kiểm tra mẫu...");
    const { data: sess, ok: sessOk } = await rest("POST", "/rest/v1/quiz_sessions", {
      title: "KT HK1 Toán 12A1",
      exam_id: exam1Id,
      class_id: classId,
      teacher_id: TEACHER_ID,
      status: "active",
    });
    if (!sessOk) throw new Error("Lỗi tạo session: " + JSON.stringify(sess));
    console.log("  ✅ Bài kiểm tra:", sess[0].title);
  }

  // ── Kết quả ────────────────────────────────────────────────────────────────
  console.log("\n" + "=".repeat(60));
  console.log("✅ SEED HOÀN THÀNH!");
  console.log("=".repeat(60));
  console.log("\nTài khoản đăng nhập:");
  console.log("  Giáo viên: hauvuhdvn@gmail.com  / (mật khẩu hiện tại của bạn)");
  console.log("  Học sinh:  sv001@school.vn       / 123456");
  console.log("  Học sinh:  sv002@school.vn       / 123456");
  console.log("\nLưu ý: Cập nhật pdf_file_id trong Supabase nếu muốn xem PDF thật.");
}

main().catch((err) => { console.error("❌ Lỗi:", err.message); process.exit(1); });

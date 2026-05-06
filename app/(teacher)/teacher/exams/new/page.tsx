import ExamForm from "../ExamForm";

export default function NewExamPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[32px] font-[600] text-[#1c1c1c]"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>Tạo đề thi mới</h1>
      </div>
      <ExamForm />
    </div>
  );
}

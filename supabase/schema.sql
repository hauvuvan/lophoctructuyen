-- =============================================
-- SCHEMA: Phần mềm Thi Trắc Nghiệm
-- Chạy toàn bộ file này trong Supabase SQL Editor
-- =============================================

-- =============================================
-- 1. PROFILES (mở rộng auth.users)
-- =============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('teacher', 'student')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tự động tạo profile khi user đăng ký
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 2. CLASSES (lớp học)
-- =============================================
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 3. CLASS_STUDENTS (học sinh trong lớp)
-- =============================================
CREATE TABLE IF NOT EXISTS class_students (
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (class_id, student_id)
);

-- =============================================
-- 4. EXAMS (đề thi)
-- =============================================
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subject TEXT DEFAULT '',
  pdf_file_id TEXT NOT NULL,           -- Google Drive File ID
  solution_pdf_file_id TEXT,           -- File ID PDF lời giải (tuỳ chọn)
  time_limit_minutes INT NOT NULL DEFAULT 90,
  teacher_id UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  is_public BOOLEAN DEFAULT FALSE
);

-- =============================================
-- 5. QUESTIONS (câu hỏi trong đề thi)
-- =============================================
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  order_num INT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('mc', 'true_false', 'fill_number')),
  -- mc:          answer_key = "A" | "B" | "C" | "D"
  -- true_false:  answer_key = '["true","false","true","false"]'  (4 phần tử)
  -- fill_number: answer_key = "3" | "-4" | "1.5"
  answer_key TEXT NOT NULL,
  UNIQUE (exam_id, order_num)
);

-- =============================================
-- 6. QUIZ_SESSIONS (bài kiểm tra = đề + lớp + thời gian)
-- =============================================
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id),
  class_id UUID REFERENCES classes(id),
  teacher_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed', 'scheduled')),
  open_at TIMESTAMPTZ,              -- Thời gian mở bài kiểm tra (NULL = mở ngay)
  close_at TIMESTAMPTZ,             -- Thời gian đóng bài kiểm tra (NULL = không giới hạn)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 7. SUBMISSIONS (bài nộp)
-- =============================================
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id),
  quiz_session_id UUID REFERENCES quiz_sessions(id),
  student_id UUID NOT NULL REFERENCES profiles(id),
  score NUMERIC(5,2) DEFAULT 0,
  time_spent_seconds INT DEFAULT 0,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (exam_id, student_id)
);

-- =============================================
-- 8. SUBMISSION_ANSWERS (đáp án từng câu)
-- =============================================
CREATE TABLE IF NOT EXISTS submission_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id),
  -- mc:          answer = "A" | null
  -- true_false:  answer = '["true","false",null,"true"]'  (null = chưa chọn)
  -- fill_number: answer = "1.5" | null
  answer TEXT,
  points_earned NUMERIC(5,2) DEFAULT 0
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_answers ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_select_teacher" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'teacher')
);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- CLASSES
CREATE POLICY "classes_all_teacher" ON classes FOR ALL USING (teacher_id = auth.uid());
CREATE POLICY "classes_select_student" ON classes FOR SELECT USING (
  EXISTS (SELECT 1 FROM class_students cs WHERE cs.class_id = classes.id AND cs.student_id = auth.uid())
);

-- CLASS_STUDENTS
CREATE POLICY "cs_all_teacher" ON class_students FOR ALL USING (
  EXISTS (SELECT 1 FROM classes c WHERE c.id = class_students.class_id AND c.teacher_id = auth.uid())
);
CREATE POLICY "cs_select_student" ON class_students FOR SELECT USING (student_id = auth.uid());

-- EXAMS
CREATE POLICY "exams_all_teacher" ON exams FOR ALL USING (teacher_id = auth.uid());
CREATE POLICY "exams_select_active" ON exams FOR SELECT USING (is_active = TRUE);

-- QUESTIONS
CREATE POLICY "questions_all_teacher" ON questions FOR ALL USING (
  EXISTS (SELECT 1 FROM exams e WHERE e.id = questions.exam_id AND e.teacher_id = auth.uid())
);
CREATE POLICY "questions_select_student" ON questions FOR SELECT USING (
  EXISTS (SELECT 1 FROM exams e WHERE e.id = questions.exam_id AND e.is_active = TRUE)
);

-- QUIZ_SESSIONS
CREATE POLICY "sessions_all_teacher" ON quiz_sessions FOR ALL USING (teacher_id = auth.uid());
CREATE POLICY "sessions_select_student" ON quiz_sessions FOR SELECT USING (
  class_id IS NULL OR EXISTS (
    SELECT 1 FROM class_students cs WHERE cs.class_id = quiz_sessions.class_id AND cs.student_id = auth.uid() AND cs.status = 'approved'
  )
);

-- SUBMISSIONS
CREATE POLICY "submissions_insert_own" ON submissions FOR INSERT WITH CHECK (student_id = auth.uid());
CREATE POLICY "submissions_select_own" ON submissions FOR SELECT USING (student_id = auth.uid());
CREATE POLICY "submissions_select_teacher" ON submissions FOR SELECT USING (
  EXISTS (SELECT 1 FROM exams e WHERE e.id = submissions.exam_id AND e.teacher_id = auth.uid())
);

-- SUBMISSION_ANSWERS
CREATE POLICY "sa_insert_own" ON submission_answers FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM submissions s WHERE s.id = submission_answers.submission_id AND s.student_id = auth.uid())
);
CREATE POLICY "sa_select_own" ON submission_answers FOR SELECT USING (
  EXISTS (SELECT 1 FROM submissions s WHERE s.id = submission_answers.submission_id AND s.student_id = auth.uid())
);
CREATE POLICY "sa_select_teacher" ON submission_answers FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM submissions s
    JOIN exams e ON e.id = s.exam_id
    WHERE s.id = submission_answers.submission_id AND e.teacher_id = auth.uid()
  )
);

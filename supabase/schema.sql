-- ==============================================================================
-- DRISHTI SCHOOL MANAGEMENT SYSTEM - DATABASE SCHEMA & SEED DATA
-- Target: Supabase (PostgreSQL)
-- ==============================================================================

-- 1. CLEANUP (Optional reset)
DROP TABLE IF EXISTS exam_results CASCADE;
DROP TABLE IF EXISTS exams CASCADE;
DROP TABLE IF EXISTS daily_homework CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS notices CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS timetable_slots CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS teachers CASCADE;
DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS classes CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ==============================================================================
-- 2. TABLES DEFINITIONS
-- ==============================================================================

-- A. User Profiles (Auth & Roles)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  login_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  password TEXT DEFAULT 'password123',
  role TEXT NOT NULL CHECK (role IN ('STUDENT', 'TEACHER', 'ADMIN')),
  avatar TEXT,
  permissions JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- B. School Classes, Sections, Subjects
CREATE TABLE classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  grade_level INT NOT NULL,
  sections JSONB NOT NULL DEFAULT '[]',
  streams JSONB DEFAULT '[]'
);

CREATE TABLE sections (
  id TEXT PRIMARY KEY,
  class_name TEXT NOT NULL,
  section_name TEXT NOT NULL,
  class_teacher_name TEXT,
  class_teacher_id TEXT,
  student_count INT DEFAULT 0,
  streams JSONB DEFAULT '[]'
);

CREATE TABLE subjects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Core', 'Elective', 'Language'))
);

-- C. Students
CREATE TABLE students (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  student_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  roll_no TEXT NOT NULL,
  class_name TEXT NOT NULL,
  section TEXT NOT NULL,
  dob DATE,
  gender TEXT,
  parent_name TEXT,
  parent_phone TEXT,
  parent_email TEXT,
  address TEXT,
  blood_group TEXT,
  attendance_rate NUMERIC DEFAULT 0,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- D. Teachers
CREATE TABLE teachers (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  teacher_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  is_class_teacher BOOLEAN DEFAULT false,
  class_teacher_of JSONB,
  subject_assignments JSONB DEFAULT '[]',
  avatar TEXT,
  status TEXT DEFAULT 'Active',
  permissions JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- E. Daily Attendance
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  roll_no TEXT,
  name TEXT,
  class_name TEXT NOT NULL,
  section TEXT NOT NULL,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LEAVE', 'HOLIDAY')),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id, date)
);

-- F. Notices & Announcements
CREATE TABLE notices (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  published_by TEXT NOT NULL,
  publisher_role TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'NORMAL',
  priority TEXT NOT NULL DEFAULT 'NORMAL',
  target_audience JSONB NOT NULL DEFAULT '["All Classes"]',
  deadline DATE,
  attachment_name TEXT,
  enrollment_status TEXT,
  applicant_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- G. Assignments & Submissions
CREATE TABLE assignments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  teacher_name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  section TEXT NOT NULL,
  description TEXT,
  uploaded_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  attachment_name TEXT,
  attachment_size TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING',
  submission_date DATE,
  student_submission JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- H. Homework
CREATE TABLE daily_homework (
  id TEXT PRIMARY KEY,
  date DATE NOT NULL,
  class_name TEXT NOT NULL,
  section TEXT NOT NULL,
  teacher_name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- I. Exams & Past Results
CREATE TABLE exams (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('Unit Test', 'Mid Term', 'Pre-Board', 'Final Exam', 'Practical')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  class_name TEXT NOT NULL,
  subjects JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT chk_preboard_board_classes CHECK (
    exam_type != 'Pre-Board' OR class_name IN ('Class X', 'Class XII', 'Class X & XII (CBSE Board)')
  )
);

CREATE TABLE exam_results (
  id TEXT PRIMARY KEY,
  student_id TEXT,
  exam_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  date DATE NOT NULL,
  marks_obtained NUMERIC NOT NULL,
  total_marks NUMERIC NOT NULL,
  percentage NUMERIC NOT NULL,
  grade TEXT NOT NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- J. Timetable Slots
CREATE TABLE timetable_slots (
  id TEXT PRIMARY KEY,
  role_type TEXT DEFAULT 'STUDENT',
  period INT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  subject TEXT NOT NULL,
  teacher_name TEXT NOT NULL,
  room TEXT NOT NULL,
  class_name TEXT,
  section TEXT
);

-- ==============================================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable_slots ENABLE ROW LEVEL SECURITY;

-- Allow read/write access with Supabase anon/publishable key for now
CREATE POLICY "Public read/write profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write classes" ON classes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write sections" ON sections FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write subjects" ON subjects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write students" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write teachers" ON teachers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write attendance" ON attendance FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write notices" ON notices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write assignments" ON assignments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write daily_homework" ON daily_homework FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write exams" ON exams FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write exam_results" ON exam_results FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read/write timetable_slots" ON timetable_slots FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- 4. SEED DATA
-- ==============================================================================

-- 4.1 Profiles (Default Demo Accounts)
INSERT INTO profiles (id, login_id, name, email, phone, role, avatar, permissions) VALUES
('a0000000-0000-0000-0000-000000000001', 'student1', 'Aarav Sharma', 'aarav.sharma@student.drishti.edu.in', '+91 98765 43210', 'STUDENT', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', NULL),
('a0000000-0000-0000-0000-000000000002', 'teacher1', 'Ms. Anita Sharma', 'anita.sharma@drishti.edu.in', '+91 98111 22334', 'TEACHER', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80', '{"canMarkAttendance": true, "canUploadAssignment": true, "canUploadExamMarks": true, "canUploadHomework": true, "canPublishNotice": true, "canManageClasses": false}'),
('a0000000-0000-0000-0000-000000000003', 'teacher2', 'Mr. Rajesh Gupta', 'rajesh.gupta@drishti.edu.in', '+91 98222 33445', 'TEACHER', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80', '{"canMarkAttendance": false, "canUploadAssignment": true, "canUploadExamMarks": true, "canUploadHomework": false, "canPublishNotice": false, "canManageClasses": false}'),
('a0000000-0000-0000-0000-000000000004', 'admin1', 'Dr. Sunita Rao', 'principal@drishti.edu.in', '+91 98999 11223', 'ADMIN', 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80', NULL);

-- 4.2 Classes
INSERT INTO classes (id, name, grade_level, sections, streams) VALUES
('cls-9', 'Class IX', 9, '["A", "B", "C"]', '[]'),
('cls-10', 'Class X', 10, '["A", "B", "C"]', '[]'),
('cls-11', 'Class XI', 11, '["A", "B"]', '["Non-Med", "Med", "Humanities", "Commerce"]'),
('cls-12', 'Class XII', 12, '["A", "B"]', '["Non-Med", "Med", "Humanities", "Commerce"]');

-- 4.3 Sections
INSERT INTO sections (id, class_name, section_name, class_teacher_name, class_teacher_id, student_count, streams) VALUES
('sec-10a', 'Class X', 'A', 'Ms. Anita Sharma', 't-201', 42, '[]'),
('sec-10b', 'Class X', 'B', 'Mr. Arvind Saxena', 't-205', 40, '[]'),
('sec-10c', 'Class X', 'C', 'Mrs. Neha Kaushik', 't-206', 38, '[]'),
('sec-9a', 'Class IX', 'A', 'Mr. Rakesh Menon', 't-207', 41, '[]'),
('sec-9b', 'Class IX', 'B', 'Mrs. Sunita Verma', 't-203', 39, '[]'),
('sec-9c', 'Class IX', 'C', 'Mr. Pradeep Joshi', 't-208', 40, '[]'),
('sec-11a', 'Class XI', 'A', 'Dr. Meenakshi Sundaram', 't-209', 35, '["Non-Med", "Med", "Humanities", "Commerce"]'),
('sec-11b', 'Class XI', 'B', 'Mr. Tarun Gill', 't-210', 36, '["Non-Med", "Med", "Humanities", "Commerce"]'),
('sec-12a', 'Class XII', 'A', 'Mrs. Geeta Batra', 't-211', 34, '["Non-Med", "Med", "Humanities", "Commerce"]'),
('sec-12b', 'Class XII', 'B', 'Mr. Harish Chander', 't-212', 35, '["Non-Med", "Med", "Humanities", "Commerce"]');

-- 4.4 Subjects
INSERT INTO subjects (id, name, code, category) VALUES
('sub-1', 'Mathematics', 'MATH-101', 'Core'),
('sub-2', 'Science', 'SCI-102', 'Core'),
('sub-3', 'English Language & Lit', 'ENG-103', 'Language'),
('sub-4', 'Social Science', 'SST-104', 'Core'),
('sub-5', 'Hindi Course-A', 'HIN-105', 'Language'),
('sub-6', 'Information Technology', 'IT-402', 'Elective'),
('sub-7', 'Art & Design', 'ART-107', 'Elective');

-- 4.5 Teachers
INSERT INTO teachers (id, user_id, teacher_id, name, email, phone, is_class_teacher, class_teacher_of, subject_assignments, avatar, status, permissions) VALUES
('t-201', 'a0000000-0000-0000-0000-000000000002', 'TCH-2026-01', 'Ms. Anita Sharma', 'anita.sharma@drishti.edu.in', '+91 98111 22334', true, '{"className": "Class X", "section": "A"}', '[{"subject": "Mathematics", "className": "Class X", "section": "A"}, {"subject": "Mathematics", "className": "Class X", "section": "B"}, {"subject": "Mathematics", "className": "Class IX", "section": "C"}]', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80', 'Active', '{"canMarkAttendance": true, "canUploadAssignment": true, "canUploadExamMarks": true, "canUploadHomework": true, "canPublishNotice": true, "canManageClasses": false}'),
('t-202', 'a0000000-0000-0000-0000-000000000003', 'TCH-2026-02', 'Mr. Rajesh Gupta', 'rajesh.gupta@drishti.edu.in', '+91 98222 33445', false, NULL, '[{"subject": "Science", "className": "Class IX", "section": "A"}, {"subject": "Science", "className": "Class IX", "section": "B"}]', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80', 'Active', '{"canMarkAttendance": false, "canUploadAssignment": true, "canUploadExamMarks": true, "canUploadHomework": false, "canPublishNotice": false, "canManageClasses": false}');

-- 4.6 Students
INSERT INTO students (id, user_id, student_id, name, roll_no, class_name, section, dob, gender, parent_name, parent_phone, parent_email, address, blood_group, attendance_rate, avatar) VALUES
('s-101', 'a0000000-0000-0000-0000-000000000001', 'STU-2026-101', 'Aarav Sharma', '12', 'Class X', 'A', '2010-04-15', 'Male', 'Ramesh Sharma', '+91 98765 43210', 'ramesh.sharma@example.com', 'B-42, Sector 14, Rohini, New Delhi - 110085', 'B+', 87.5, '/default-avatar.png'),
('s-102', NULL, 'STU-2026-102', 'Ananya Patel', '01', 'Class X', 'A', '2010-02-18', 'Female', 'Bhavesh Patel', '+91 98765 43211', 'bhavesh.patel@example.com', 'Flat 304, Palm Heights, New Delhi', 'O+', 95.0, '/default-avatar.png'),
('s-103', NULL, 'STU-2026-103', 'Arjun Mehta', '02', 'Class X', 'A', '2009-11-23', 'Male', 'Sanjay Mehta', '+91 98765 43212', 'sanjay.mehta@example.com', '12-A, Green Park, New Delhi', 'A+', 82.5, '/default-avatar.png'),
('s-104', NULL, 'STU-2026-104', 'Diya Nair', '03', 'Class X', 'A', '2010-06-30', 'Female', 'Kiran Nair', '+91 98765 43213', 'kiran.nair@example.com', 'C-102, Silver Oaks, New Delhi', 'B+', 91.0, '/default-avatar.png');

-- 4.7 Notices
INSERT INTO notices (id, title, description, published_date, published_by, publisher_role, type, priority, target_audience, deadline, attachment_name, enrollment_status, applicant_count) VALUES
('not-01', 'Urgent: Submission of CBSE Board Registration Verification Forms', 'All Class X students and parents must verify their pre-printed details, spelling of names, and subject codes on the verification checklist. Signed slip must be submitted to your Class Teacher by September 24, 2026 without delay.', '2026-09-19', 'Dr. Sunita Rao (Principal)', 'ADMIN', 'NORMAL', 'URGENT', '["Class X", "Class XII"]', '2026-09-24', 'CBSE_Verification_Instructions.pdf', NULL, 0),
('not-02', 'Annual Inter-School STEM & Robotics Olympiad 2026', 'Registrations are now open for the prestigious North Zone Robotics & Artificial Intelligence Hackathon. Teams of up to 3 students from Classes IX-XII can participate. School will provide mentorship and components.', '2026-09-18', 'Ms. Anita Sharma (Head of Science Club)', 'TEACHER', 'ENROLLMENT', 'IMPORTANT', '["Class IX", "Class X", "Class XI", "Class XII"]', '2026-09-28', 'STEM_Olympiad_Brochure_2026.pdf', 'NOT_APPLIED', 38),
('not-03', 'Parent-Teacher Meeting (PTM) for Mid-Term Performance Review', 'The second term PTM is scheduled for Saturday, 26th September 2026 from 8:30 AM to 12:30 PM. Parents are requested to adhere strictly to their allotted roll-number time slots to ensure smooth interaction.', '2026-09-15', 'Academic Coordinator', 'ADMIN', 'NORMAL', 'IMPORTANT', '["All Classes"]', NULL, 'PTM_Time_Slot_Schedule.pdf', NULL, 0);

-- 4.8 Assignments
INSERT INTO assignments (id, title, subject, teacher_name, class_name, section, description, uploaded_date, due_date, attachment_name, attachment_size, status, submission_date, student_submission) VALUES
('asg-01', 'Quadratic Equations & Nature of Roots Problem Set', 'Mathematics', 'Ms. Anita Sharma', 'Class X', 'A', 'Solve problems 1 to 25 from NCERT Exemplar Chapter 4. Ensure you show all intermediate factorization and discriminant calculations clearly with proper steps.', '2026-09-17', '2026-09-22', 'Maths_Quadratic_Exercise_Set_4.pdf', '1.4 MB', 'PENDING', NULL, NULL),
('asg-02', 'Ray Optics: Reflection, Refraction & Ray Diagrams', 'Science', 'Mr. Rajesh Gupta', 'Class X', 'A', 'Draw neat ray diagrams for concave and convex mirrors showing image formations for different object positions. Answer numericals 1 through 10 on magnification.', '2026-09-15', '2026-09-24', 'Physics_Optics_Worksheet.pdf', '2.1 MB', 'PENDING', NULL, NULL),
('asg-03', 'Analytical Paragraph & Formal Letter to Editor', 'English Language & Lit', 'Mrs. Sunita Verma', 'Class X', 'A', 'Write an analytical paragraph (100-120 words) based on the pie chart showing youth recreational activities, and draft a formal letter to the editor concerning stray animal welfare.', '2026-09-10', '2026-09-16', 'English_Writing_Skill_Prompts.pdf', '820 KB', 'SUBMITTED', '2026-09-14', '{"fileName": "Aarav_Sharma_English_Assignment.pdf", "submittedAt": "2026-09-14 17:45", "remarks": "Completed all questions and proofread formatting."}');

-- 4.9 Exams & Results
INSERT INTO exams (id, title, exam_type, start_date, end_date, class_name, subjects) VALUES
('ex-01', 'Mid-Term Assessment Examinations 2026', 'Mid Term', '2026-10-06', '2026-10-16', 'Class X', '[{"subject": "Mathematics", "date": "2026-10-06", "time": "09:00 AM - 12:00 PM", "maxMarks": 80, "room": "Hall A"}, {"subject": "Science", "date": "2026-10-08", "time": "09:00 AM - 12:00 PM", "maxMarks": 80, "room": "Hall A"}, {"subject": "English Language & Lit", "date": "2026-10-10", "time": "09:00 AM - 12:00 PM", "maxMarks": 80, "room": "Room 204"}]');

INSERT INTO exam_results (id, student_id, exam_name, subject, date, marks_obtained, total_marks, percentage, grade, remarks) VALUES
('res-01', 's-101', 'Periodic Unit Test 1 (July 2026)', 'Mathematics', '2026-07-20', 46, 50, 92, 'A1', 'Excellent mastery of polynomial expansions and linear equations.'),
('res-02', 's-101', 'Periodic Unit Test 1 (July 2026)', 'Science', '2026-07-22', 44, 50, 88, 'A2', 'Very good conceptual grasp of Chemical reactions and acids.'),
('res-03', 's-101', 'Periodic Unit Test 1 (July 2026)', 'English Language & Lit', '2026-07-24', 41, 50, 82, 'B1', 'Good vocabulary; maintain attention on formal letter spacing.');

-- 4.10 Timetable Slots
INSERT INTO timetable_slots (id, role_type, period, start_time, end_time, subject, teacher_name, room, class_name, section) VALUES
('tt-1', 'STUDENT', 1, '08:00', '08:45', 'Mathematics', 'Ms. Anita Sharma', 'Room 102', 'Class X', 'A'),
('tt-2', 'STUDENT', 2, '08:50', '09:35', 'Science', 'Mr. Rajesh Gupta', 'Physics Lab', 'Class X', 'A'),
('tt-3', 'STUDENT', 3, '09:40', '10:25', 'English Language', 'Mrs. Sunita Verma', 'Room 102', 'Class X', 'A'),
('tt-4', 'STUDENT', 4, '10:45', '11:30', 'Social Science', 'Mr. Vikram Singh', 'Room 102', 'Class X', 'A'),
('tt-5', 'STUDENT', 5, '11:35', '12:20', 'Hindi Course-A', 'Mrs. Neha Kaushik', 'Room 102', 'Class X', 'A');

-- ==============================================================================
-- 5. CLASS TEACHER PERKS & SECTION ALLOCATION HELPER
-- ==============================================================================
-- Function to safely assign class teacher with perks in Supabase
-- Can be called by Admin: SELECT assign_class_teacher('t-201', 'Class X', 'A');
CREATE OR REPLACE FUNCTION assign_class_teacher(
  p_teacher_id TEXT,
  p_class_name TEXT,
  p_section_name TEXT
) RETURNS VOID AS $$
DECLARE
  v_teacher_name TEXT;
  v_user_id UUID;
BEGIN
  -- Get teacher details
  SELECT name, user_id INTO v_teacher_name, v_user_id FROM teachers WHERE id = p_teacher_id;
  
  -- 1. Unassign any other teacher previously holding this section
  UPDATE teachers
  SET is_class_teacher = false,
      class_teacher_of = NULL,
      permissions = jsonb_set(
        jsonb_set(COALESCE(permissions, '{}'::jsonb), '{canMarkAttendance}', 'false'::jsonb),
        '{canUploadHomework}', 'false'::jsonb
      )
  WHERE is_class_teacher = true
    AND class_teacher_of->>'className' = p_class_name
    AND class_teacher_of->>'section' = p_section_name
    AND id != p_teacher_id;

  -- 2. Clear previous section held by this teacher (if any)
  UPDATE sections
  SET class_teacher_name = NULL, class_teacher_id = NULL
  WHERE class_teacher_id = p_teacher_id;

  -- 3. Assign new section
  UPDATE sections
  SET class_teacher_name = v_teacher_name, class_teacher_id = p_teacher_id
  WHERE class_name = p_class_name AND section_name = p_section_name;

  -- 4. Grant perks to teacher
  UPDATE teachers
  SET is_class_teacher = true,
      class_teacher_of = json_build_object('className', p_class_name, 'section', p_section_name)::jsonb,
      permissions = jsonb_set(
        jsonb_set(
          jsonb_set(COALESCE(permissions, '{}'::jsonb), '{canMarkAttendance}', 'true'::jsonb),
          '{canUploadHomework}', 'true'::jsonb
        ),
        '{canPublishNotice}', 'true'::jsonb
      )
  WHERE id = p_teacher_id;

  -- 5. Sync profile permissions if linked
  IF v_user_id IS NOT NULL THEN
    UPDATE profiles
    SET permissions = (SELECT permissions FROM teachers WHERE id = p_teacher_id)
    WHERE id = v_user_id;
  END IF;
END;
$$ LANGUAGE plpgsql;


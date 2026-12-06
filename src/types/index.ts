export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN'

export interface TeacherPermissions {
  canMarkAttendance: boolean
  canUploadAssignment: boolean
  canUploadExamMarks: boolean
  canUploadHomework: boolean
  canPublishNotice: boolean
  canManageClasses?: boolean
}

export interface StudentProfile {
  id: string
  studentId: string
  loginId?: string
  password?: string
  name: string
  rollNo: string
  className: string
  section: string
  dob: string
  gender: 'Male' | 'Female' | 'Other'
  parentName: string
  parentPhone: string
  parentEmail?: string
  address?: string
  bloodGroup?: string
  attendanceRate: number
  avatar: string
}

export interface SubjectAssignment {
  subject: string
  className: string
  section: string
}

export interface TeacherProfile {
  id: string
  teacherId: string
  name: string
  email: string
  phone: string
  isClassTeacher: boolean
  classTeacherOf?: {
    className: string
    section: string
  }
  subjectAssignments: SubjectAssignment[]
  avatar: string
  status: 'Active' | 'On Leave' | 'Inactive'
  permissions: TeacherPermissions
}

export interface User {
  id: string
  loginId: string
  name: string
  email?: string
  phone?: string
  role: Role
  avatar: string
  permissions?: TeacherPermissions
  studentDetails?: StudentProfile
  teacherDetails?: TeacherProfile
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LEAVE' | 'HOLIDAY'

export interface DailyAttendanceRecord {
  date: string // YYYY-MM-DD
  status: AttendanceStatus
  reason?: string
}

export interface StudentAttendanceStats {
  overallPercentage: number
  totalClasses: number
  attendedClasses: number
  presentCount: number
  absentCount: number
  leaveCount: number
  monthlyRecords: Record<string, DailyAttendanceRecord> // key: YYYY-MM-DD
}

export interface ClassAttendanceStudent {
  studentId: string
  rollNo: string
  name: string
  avatar: string
  status: 'PRESENT' | 'ABSENT' | 'LEAVE'
  note?: string
}

export type NoticeType = 'NORMAL' | 'ENROLLMENT'
export type NoticePriority = 'NORMAL' | 'IMPORTANT' | 'URGENT'
export type EnrollmentStatus = 'NOT_APPLIED' | 'APPLIED' | 'CLOSED'

export interface Notice {
  id: string
  title: string
  description: string
  publishedDate: string
  publishedBy: string
  publisherRole: Role
  type: NoticeType
  priority: NoticePriority
  targetAudience: string[]
  deadline?: string
  attachmentName?: string
  enrollmentStatus?: EnrollmentStatus
  applicantCount?: number
}

export type AssignmentStatus = 'PENDING' | 'SUBMITTED' | 'OVERDUE' | 'COMPLETED'

export interface Assignment {
  id: string
  title: string
  subject: string
  teacherName: string
  className: string
  section: string
  description: string
  uploadedDate: string
  dueDate: string
  attachmentName?: string
  attachmentSize?: string
  status: AssignmentStatus
  submissionDate?: string
  studentSubmission?: {
    fileName: string
    submittedAt: string
    remarks?: string
  }
}

export interface HomeworkItem {
  id: string
  subject: string
  task: string
  attachmentName?: string
  isCompleted?: boolean
}

export interface DailyHomework {
  date: string // YYYY-MM-DD
  className: string
  section: string
  teacherName: string
  items: HomeworkItem[]
}

export interface ExamSubjectSchedule {
  subject: string
  date: string
  time: string
  maxMarks: number
  room: string
}

export interface Exam {
  id: string
  title: string
  examType: 'Unit Test' | 'Mid Term' | 'Pre-Board' | 'Final Exam' | 'Practical'
  startDate: string
  endDate: string
  className: string
  subjects: ExamSubjectSchedule[]
}

export interface ExamResult {
  id: string
  examName: string
  subject: string
  date: string
  marksObtained: number
  totalMarks: number
  percentage: number
  grade: string
  remarks?: string
}

export interface TimetableSlot {
  id: string
  period: number
  startTime: string
  endTime: string
  subject: string
  teacherName: string
  room: string
  className?: string
  section?: string
}

export type SeniorSecondaryStream = 'Non-Med' | 'Med' | 'Humanities' | 'Commerce'

export interface SchoolClass {
  id: string
  name: string
  gradeLevel: number
  sections: string[]
  streams?: string[]
}

export interface SchoolSection {
  id: string
  className: string
  sectionName: string
  classTeacherName?: string
  classTeacherId?: string
  studentCount: number
  streams?: string[]
  stream?: string
}

export interface SchoolSubject {
  id: string
  name: string
  code: string
  category: 'Core' | 'Elective' | 'Language'
}

import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TeacherClassCard } from '../../components/cards/TeacherClassCard'
import { TimetableCard } from '../../components/cards/TimetableCard'
import { mockTeacherTimetable } from '../../data/mock/timetable'
import {
  CalendarCheck,
  BookOpen,
  FileText,
  Award,
  Bell,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  Lock,
} from 'lucide-react'

export const TeacherDashboard: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails

  const isCT = Boolean(teacher?.isClassTeacher)
  const permissions = {
    canMarkAttendance: isCT || Boolean(user?.permissions?.canMarkAttendance),
    canUploadAssignment: true,
    canUploadExamMarks: true,
    canUploadHomework: isCT || Boolean(user?.permissions?.canUploadHomework),
    canPublishNotice: isCT || Boolean(user?.permissions?.canPublishNotice),
  }

  const assignedClasses = teacher?.subjectAssignments || [
    { className: 'Class X', section: 'A', subject: 'Mathematics' },
    { className: 'Class X', section: 'B', subject: 'Mathematics' },
    { className: 'Class IX', section: 'C', subject: 'Mathematics' },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Teacher Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-500 via-orange-600 to-amber-600 p-5 sm:p-7 text-white shadow-lg shadow-brand-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={teacher?.avatar || user?.avatar}
              alt={teacher?.name || user?.name}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border-2 border-white/50 shadow-md"
            />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-white">
                <Sparkles className="h-3 w-3" /> Staff ID: {teacher?.teacherId || 'TCH-001'}
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">{teacher?.name || user?.name}</h1>
              <p className="text-xs sm:text-sm text-orange-100 font-medium">
                {teacher?.isClassTeacher
                  ? `Class Teacher of ${teacher.classTeacherOf?.className}-${teacher.classTeacherOf?.section}`
                  : 'Subject Teacher'}
                {' • '}
                {assignedClasses.map((a) => a.subject).filter((v, i, arr) => arr.indexOf(v) === i).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md border border-white/30">
              Status: {teacher?.status || 'Active'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quick Actions Grid (Filtered by teacher's dynamic permissions) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Authorized Quick Actions
          </h2>
          <span className="text-[11px] text-slate-400 font-medium">Filtered by assigned role & permissions</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Mark Attendance (only if canMarkAttendance) */}
          {permissions.canMarkAttendance ? (
            <Card
              hoverable
              onClick={() => navigate('/teacher/attendance')}
              className="p-4 flex flex-col items-center text-center space-y-2 border-emerald-100 hover:border-emerald-300 group"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">Mark Attendance</p>
                <p className="text-[10px] text-slate-500">{teacher?.classTeacherOf?.className || 'Class X-A'}</p>
              </div>
            </Card>
          ) : (
            <div className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center text-center space-y-2 opacity-60 cursor-not-allowed">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200 text-slate-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-600">Mark Attendance</p>
                <p className="text-[10px] text-slate-400">Class teachers only</p>
              </div>
            </div>
          )}

          {/* Upload Assignment (if canUploadAssignment) */}
          {permissions.canUploadAssignment && (
            <Card
              hoverable
              onClick={() => navigate('/teacher/assignments')}
              className="p-4 flex flex-col items-center text-center space-y-2 border-sky-100 hover:border-sky-300 group"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 group-hover:scale-105 transition-transform">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">Upload Assignment</p>
                <p className="text-[10px] text-slate-500">Subject worksheets</p>
              </div>
            </Card>
          )}

          {/* Enter Marks (if canUploadExamMarks) */}
          {permissions.canUploadExamMarks && (
            <Card
              hoverable
              onClick={() => navigate('/teacher/exams')}
              className="p-4 flex flex-col items-center text-center space-y-2 border-purple-100 hover:border-purple-300 group"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 group-hover:scale-105 transition-transform">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">Enter Exam Marks</p>
                <p className="text-[10px] text-slate-500">Assessments & tests</p>
              </div>
            </Card>
          )}

          {/* Upload Homework (Class teachers only) */}
          {permissions.canUploadHomework ? (
            <Card
              hoverable
              onClick={() => navigate('/teacher/homework')}
              className="p-4 flex flex-col items-center text-center space-y-2 border-brand-100 hover:border-brand-300 group"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 group-hover:scale-105 transition-transform">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">Upload Homework</p>
                <p className="text-[10px] text-slate-500">Daily section tasks</p>
              </div>
            </Card>
          ) : (
            <div className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center text-center space-y-2 opacity-60 cursor-not-allowed">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200 text-slate-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-600">Daily Homework</p>
                <p className="text-[10px] text-slate-400">Class teacher role req.</p>
              </div>
            </div>
          )}

          {/* Post Notice (if canPublishNotice) */}
          {permissions.canPublishNotice ? (
            <Card
              hoverable
              onClick={() => navigate('/teacher/notices')}
              className="p-4 flex flex-col items-center text-center space-y-2 border-amber-100 hover:border-amber-300 group"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 group-hover:scale-105 transition-transform">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">Post Notice</p>
                <p className="text-[10px] text-slate-500">Circulars & events</p>
              </div>
            </Card>
          ) : (
            <div className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center text-center space-y-2 opacity-60 cursor-not-allowed">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200 text-slate-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-600">Post Notice</p>
                <p className="text-[10px] text-slate-400">Permission restricted</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Today's Teaching Schedule */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Today's Teaching Schedule</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
              {mockTeacherTimetable.length} Periods
            </span>
          </div>
          <span className="text-xs font-medium text-slate-400">Monday Timetable</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {mockTeacherTimetable.map((slot, index) => (
            <TimetableCard key={slot.id} slot={slot} isCurrentPeriod={index === 0} />
          ))}
        </div>
      </div>

      {/* 4. My Classes (Section overview cards) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-500" />
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">My Assigned Sections</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/teacher/classes')}
            className="text-xs text-brand-600 hover:text-brand-700"
          >
            Class Rosters
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {assignedClasses.map((item, idx) => (
            <TeacherClassCard
              key={idx}
              className={item.className}
              section={item.section}
              subject={item.subject}
              studentCount={item.className === 'Class X' && item.section === 'A' ? 42 : 38}
              isClassTeacher={
                teacher?.classTeacherOf?.className === item.className &&
                teacher?.classTeacherOf?.section === item.section
              }
              canMarkAttendance={permissions.canMarkAttendance}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

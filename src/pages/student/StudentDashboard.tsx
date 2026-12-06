import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TimetableCard } from '../../components/cards/TimetableCard'
import { NoticeCard } from '../../components/cards/NoticeCard'
import { HomeworkCard } from '../../components/cards/HomeworkCard'
import { mockHomework } from '../../data/mock/homework'
import { mockStudentTimetable } from '../../data/mock/timetable'
import { homeworkService } from '../../services/homeworkService'
import { noticeService, doesNoticeMatchAudience } from '../../services/noticeService'
import { examService, doesExamMatchClass } from '../../services/examService'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Notice, Exam } from '../../types'
import {
  CalendarCheck,
  BookOpen,
  FileText,
  Award,
  Bell,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const student = user?.studentDetails

  const [todayHomework, setTodayHomework] = useState(mockHomework[0]?.items || [])
  const [recentNotices, setRecentNotices] = useState<Notice[]>([])
  const [upcomingExam, setUpcomingExam] = useState<Exam | null>(null)

  useEffect(() => {
    const studentClass = student?.className || 'Class X'
    noticeService
      .getNotices()
      .then((list) => {
        setRecentNotices(list.filter((n) => doesNoticeMatchAudience(n.targetAudience, studentClass)).slice(0, 2))
      })
      .catch(() => {})

    examService
      .getUpcomingExams()
      .then((list) => {
        const matched = list.filter((e) => doesExamMatchClass(e.className, studentClass))
        setUpcomingExam(matched[0] || null)
      })
      .catch(() => {})
  }, [student?.className])

  const handleToggleHomework = async (id: string, completed: boolean) => {
    await homeworkService.toggleTaskDone(id, completed)
    setTodayHomework((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCompleted: completed } : item))
    )
    toast.success(completed ? 'Task completed!' : 'Task marked as pending')
  }

  return (
    <div className="space-y-6">
      {/* 1. Student Hero Profile Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-orange-600 to-amber-600 p-5 sm:p-7 text-white shadow-lg shadow-brand-500/20">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={student?.avatar || user?.avatar}
              alt={student?.name || user?.name}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border-2 border-white/50 shadow-md"
            />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-white">
                <Sparkles className="h-3 w-3" /> Academic Year 2026-27
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">{student?.name || user?.name}</h1>
              <p className="text-xs sm:text-sm text-orange-100 font-medium">
                {student?.className} • Section {student?.section} • Roll No. #{student?.rollNo}
              </p>
            </div>
          </div>

          {/* Attendance Quick Badge */}
          <div
            onClick={() => navigate('/student/attendance')}
            className="flex items-center justify-between sm:justify-start gap-4 rounded-2xl bg-white/15 backdrop-blur-md px-4 py-3 border border-white/20 cursor-pointer hover:bg-white/25 transition-colors"
          >
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-orange-100">Overall Attendance</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold">{student?.attendanceRate || 87.5}%</span>
                <span className="text-xs text-orange-100 font-medium">(35/40 classes)</span>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Quick Action Grid */}
      <div>
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
          Quick Access
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card
            hoverable
            onClick={() => navigate('/student/attendance')}
            className="p-4 flex flex-col items-center text-center space-y-2 border-emerald-100 hover:border-emerald-300 group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Attendance</p>
              <p className="text-[11px] text-slate-500">87.5% Present</p>
            </div>
          </Card>

          <Card
            hoverable
            onClick={() => navigate('/student/homework')}
            className="p-4 flex flex-col items-center text-center space-y-2 border-brand-100 hover:border-brand-300 group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 group-hover:scale-105 transition-transform">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Homework</p>
              <p className="text-[11px] text-slate-500">3 tasks today</p>
            </div>
          </Card>

          <Card
            hoverable
            onClick={() => navigate('/student/assignments')}
            className="p-4 flex flex-col items-center text-center space-y-2 border-sky-100 hover:border-sky-300 group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 group-hover:scale-105 transition-transform">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Assignments</p>
              <p className="text-[11px] text-slate-500">View &amp; Download</p>
            </div>
          </Card>

          <Card
            hoverable
            onClick={() => navigate('/student/exams')}
            className="p-4 flex flex-col items-center text-center space-y-2 border-orange-100 hover:border-orange-300 group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 group-hover:scale-105 transition-transform">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Exams</p>
              <p className="text-[11px] text-slate-500">Date sheet ready</p>
            </div>
          </Card>
        </div>
      </div>

      {/* 3. Today's Timetable Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Today's Class Schedule</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
              7 Periods
            </span>
          </div>
          <span className="text-xs font-medium text-slate-400">Class X-A</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {mockStudentTimetable.slice(0, 4).map((slot, index) => (
            <TimetableCard key={slot.id} slot={slot} isCurrentPeriod={index === 1} />
          ))}
        </div>
      </div>

      {/* 4. Two-Column Split: Daily Homework & Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Homework */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Today's Homework</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/student/homework')}
              rightIcon={<ChevronRight className="h-4 w-4" />}
              className="text-xs text-brand-600 hover:text-brand-700"
            >
              View All
            </Button>
          </div>

          <div className="space-y-2">
            {todayHomework.map((item) => (
              <HomeworkCard key={item.id} item={item} onToggleComplete={handleToggleHomework} />
            ))}
          </div>
        </div>

        {/* Upcoming Exams Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Upcoming Examination</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/student/exams')}
              rightIcon={<ChevronRight className="h-4 w-4" />}
              className="text-xs text-brand-600 hover:text-brand-700"
            >
              Full Schedule
            </Button>
          </div>

          {upcomingExam ? (
            <Card className="p-4 sm:p-5 space-y-3 bg-gradient-to-br from-white to-orange-50/30 border-orange-200">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-500 text-white">
                    {upcomingExam.examType}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-2">{upcomingExam.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Starts: <span className="font-semibold text-slate-800">{formatDateDDMMYYYY(upcomingExam.startDate)}</span> ({upcomingExam.className})
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3 divide-y divide-slate-100 text-xs">
                {upcomingExam.subjects.slice(0, 3).map((sub, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
                    <span className="font-bold text-slate-800">{sub.subject}</span>
                    <div className="text-slate-500 flex items-center gap-2">
                      <span>{formatDateDDMMYYYY(sub.date)}</span>
                      <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-semibold text-slate-600">
                        {sub.room}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/student/exams')}
                className="w-full text-xs"
              >
                View Syllabus & Instructions
              </Button>
            </Card>
          ) : (
            <Card className="p-6 text-center text-xs text-slate-500 border-dashed">
              No upcoming examination scheduled for {student?.className || 'your class'}.
            </Card>
          )}
        </div>
      </div>

      {/* 5. Latest School Circulars & Notices */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-brand-500" />
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Recent Notices & Events</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/student/notices')}
            rightIcon={<ChevronRight className="h-4 w-4" />}
            className="text-xs text-brand-600 hover:text-brand-700"
          >
            All Notices
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recentNotices.map((notice) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              onView={() => navigate('/student/notices')}
              onApply={() => navigate('/student/notices')}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { attendanceService } from '../../services/attendanceService'
import { useAuthStore } from '../../store/useAuthStore'
import { ClassAttendanceStudent } from '../../types'
import { initialClassRoster } from '../../data/mock/attendance'
import {
  CheckCircle2,
  XCircle,
  Save,
  Send,
  Lock,
  CheckCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

export const TeacherAttendance: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const canMarkAttendance = Boolean(
    user?.permissions?.canMarkAttendance || user?.teacherDetails?.isClassTeacher
  )

  const [selectedClass, setSelectedClass] = useState(
    user?.teacherDetails?.classTeacherOf?.className || 'Class X'
  )
  const [selectedSection, setSelectedSection] = useState(
    user?.teacherDetails?.classTeacherOf?.section || 'A'
  )
  const [selectedDate, setSelectedDate] = useState('2026-09-20')
  const [roster, setRoster] = useState<ClassAttendanceStudent[]>(initialClassRoster)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDraftSaving, setIsDraftSaving] = useState(false)

  // Permission guard
  if (!canMarkAttendance) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 mb-4 shadow-sm">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Attendance Module Restricted</h2>
        <p className="text-sm text-slate-500 max-w-md mt-1 mb-6">
          Attendance marking permissions are granted exclusively to designated Class Teachers or authorized staff by the school administration.
        </p>
        <Button variant="primary" onClick={() => navigate('/teacher/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    )
  }

  const presentCount = roster.filter((s) => s.status === 'PRESENT').length
  const absentCount = roster.filter((s) => s.status === 'ABSENT').length
  const leaveCount = roster.filter((s) => s.status === 'LEAVE').length

  const handleSetStatus = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LEAVE') => {
    setRoster((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, status } : s))
    )
  }

  const handleMarkAllPresent = () => {
    setRoster((prev) => prev.map((s) => ({ ...s, status: 'PRESENT' })))
    toast.success('Marked all students as Present')
  }

  const handleSaveDraft = async () => {
    setIsDraftSaving(true)
    try {
      await attendanceService.saveAttendanceDraft(selectedClass, selectedSection, selectedDate, roster)
      toast.success('Attendance draft saved locally.')
    } finally {
      setIsDraftSaving(false)
    }
  }

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true)
    try {
      const res = await attendanceService.submitAttendance(selectedClass, selectedSection, selectedDate, roster)
      setIsConfirmOpen(false)
      toast.success('Attendance Submitted!', {
        description: res.message,
      })
    } catch (err: any) {
      toast.error('Submission failed', { description: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mark Class Attendance"
        subtitle={`Class Teacher Roster • ${selectedClass}-${selectedSection}`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              isLoading={isDraftSaving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Draft
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsConfirmOpen(true)}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Submit Attendance
            </Button>
          </div>
        }
      />

      {/* Control Bar: Class / Section / Date Selector */}
      <Card className="p-4 bg-white border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="Class X">Class X</option>
              <option value="Class IX">Class IX</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Section</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Attendance Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleMarkAllPresent}
          leftIcon={<CheckCheck className="h-4 w-4 text-emerald-600" />}
          className="text-xs"
        >
          Mark All Present
        </Button>
      </Card>

      {/* Real-time Summary Counters Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-0.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Present</p>
          <p className="text-2xl font-black text-emerald-800">{presentCount}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-0.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Absent</p>
          <p className="text-2xl font-black text-rose-800">{absentCount}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-0.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Leave (L)</p>
          <p className="text-2xl font-black text-amber-800">{leaveCount}</p>
        </div>
      </div>

      {/* Student List: Mobile Cards + Desktop Table */}
      {/* 1. Mobile Cards View (Touch-friendly buttons) */}
      <div className="md:hidden space-y-2.5">
        {roster.map((student) => (
          <Card key={student.studentId} className="p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={student.avatar}
                alt={student.name}
                className="h-10 w-10 rounded-xl object-cover border border-slate-200"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Roll #{student.rollNo}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 truncate">{student.name}</h4>
              </div>
            </div>

            {/* Large 3-Way Segmented Touch Controls */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => handleSetStatus(student.studentId, 'PRESENT')}
                className={`py-2 px-1 rounded-lg text-xs font-extrabold transition-all min-h-[44px] flex items-center justify-center gap-1 ${
                  student.status === 'PRESENT'
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Present</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetStatus(student.studentId, 'ABSENT')}
                className={`py-2 px-1 rounded-lg text-xs font-extrabold transition-all min-h-[44px] flex items-center justify-center gap-1 ${
                  student.status === 'ABSENT'
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Absent</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetStatus(student.studentId, 'LEAVE')}
                className={`py-2 px-1 rounded-lg text-xs font-extrabold transition-all min-h-[44px] flex items-center justify-center gap-1 ${
                  student.status === 'LEAVE'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>Leave</span>
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* 2. Desktop Table View */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3 w-16">Roll</th>
              <th className="px-5 py-3">Student Name</th>
              <th className="px-5 py-3 text-center w-72">Attendance Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roster.map((student) => (
              <tr key={student.studentId} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-3 font-bold text-slate-700">#{student.rollNo}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatar}
                      alt={student.name}
                      className="h-8 w-8 rounded-lg object-cover border border-slate-200"
                    />
                    <span className="font-bold text-slate-900">{student.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-center gap-1.5 p-1 rounded-xl bg-slate-100 max-w-[280px] mx-auto">
                    <button
                      type="button"
                      onClick={() => handleSetStatus(student.studentId, 'PRESENT')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                        student.status === 'PRESENT'
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Present
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetStatus(student.studentId, 'ABSENT')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                        student.status === 'ABSENT'
                          ? 'bg-rose-500 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Absent
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetStatus(student.studentId, 'LEAVE')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                        student.status === 'LEAVE'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Leave (L)
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirmation Dialog before submission */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
        title="Confirm Attendance Submission"
        message={`You are about to officially submit attendance for ${selectedClass}-${selectedSection} (${selectedDate}): ${presentCount} Present, ${absentCount} Absent, and ${leaveCount} on Leave. Once submitted, parents of absent students will receive SMS alerts.`}
        confirmLabel="Confirm & Submit"
        isLoading={isSubmitting}
      />
    </div>
  )
}

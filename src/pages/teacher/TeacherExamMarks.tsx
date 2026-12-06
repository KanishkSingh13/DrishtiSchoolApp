import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { examService, doesExamMatchClass, isBoardClass } from '../../services/examService'
import { mockStudents } from '../../data/mock/students'
import { useAuthStore } from '../../store/useAuthStore'
import { Exam } from '../../types'
import { Award, Save, Send, AlertCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export const TeacherExamMarks: React.FC = () => {
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails

  const assignedClasses = teacher?.subjectAssignments || [
    { className: 'Class X', section: 'A', subject: 'Mathematics' },
    { className: 'Class X', section: 'B', subject: 'Mathematics' },
    { className: 'Class IX', section: 'C', subject: 'Mathematics' },
  ]

  const [selectedClassIdx, setSelectedClassIdx] = useState(0)
  const [examType, setExamType] = useState('Unit Test 2 (September 2026)')
  const [totalMarks, setTotalMarks] = useState<number>(50)
  const [scheduledExams, setScheduledExams] = useState<Exam[]>([])

  useEffect(() => {
    examService.getUpcomingExams().then(setScheduledExams).catch(() => {})
  }, [])

  // Student marks state
  const [marksMap, setMarksMap] = useState<Record<string, number | ''>>({
    's-101': 46,
    's-102': 48,
    's-103': 38,
    's-104': 44,
    's-105': 36,
    's-106': 49,
    's-107': 42,
    's-108': 45,
    's-109': 40,
    's-110': 43,
  })

  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentSelection = assignedClasses[selectedClassIdx] || assignedClasses[0]

  const handleMarkChange = (studentId: string, value: string) => {
    if (value === '') {
      setMarksMap((prev) => ({ ...prev, [studentId]: '' }))
      return
    }
    const num = Number(value)
    if (!isNaN(num)) {
      setMarksMap((prev) => ({ ...prev, [studentId]: num }))
    }
  }

  // Validation: Check if any entered marks exceed total marks
  const hasInvalidMarks = Object.entries(marksMap).some(([_, val]) => {
    if (typeof val === 'number') {
      return val < 0 || val > totalMarks
    }
    return false
  })

  const handleSaveDraft = async () => {
    await examService.saveExamMarksDraft({
      examName: examType,
      className: currentSelection.className,
      section: currentSelection.section,
      subject: currentSelection.subject,
      totalMarks,
      entries: mockStudents.map((s) => ({
        studentId: s.id,
        rollNo: s.rollNo,
        studentName: s.name,
        marks: typeof marksMap[s.id] === 'number' ? (marksMap[s.id] as number) : 0,
      })),
    })
    toast.success('Marks draft saved successfully.')
  }

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true)
    try {
      const res = await examService.submitExamMarks({
        examName: examType,
        className: currentSelection.className,
        section: currentSelection.section,
        subject: currentSelection.subject,
        totalMarks,
        entries: mockStudents.map((s) => ({
          studentId: s.id,
          rollNo: s.rollNo,
          studentName: s.name,
          marks: typeof marksMap[s.id] === 'number' ? (marksMap[s.id] as number) : 0,
        })),
      })
      setIsConfirmOpen(false)
      toast.success('Marks Uploaded Successfully!', {
        description: res.message,
      })
    } catch (err: any) {
      toast.error('Failed to submit marks', { description: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enter Assessment & Exam Marks"
        subtitle="Record marks with instant threshold validation and grade compilation"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Draft
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={hasInvalidMarks}
              onClick={() => setIsConfirmOpen(true)}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Submit Marks
            </Button>
          </div>
        }
      />

      {/* Control Selector Strip */}
      <Card className="p-4 bg-white border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Assigned Section & Subject
          </label>
          <select
            value={selectedClassIdx}
            onChange={(e) => setSelectedClassIdx(Number(e.target.value))}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 w-full focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {assignedClasses.map((item, idx) => (
              <option key={idx} value={idx}>
                {item.className}-{item.section} ({item.subject})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Exam Assessment</label>
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 w-full focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="Unit Test 2 (September 2026)">Unit Test 2 (September 2026)</option>
            <option value="Mid-Term Assessment 2026">Mid-Term Assessment 2026</option>
            {isBoardClass(currentSelection.className) && (
              <>
                <option value="Pre-Board I Examination">Pre-Board I Examination ({currentSelection.className})</option>
                <option value="Pre-Board II Examination">Pre-Board II Examination ({currentSelection.className})</option>
              </>
            )}
            <option value="Practical & Viva Voce">Practical & Viva Voce</option>
            {scheduledExams
              .filter((e) => doesExamMatchClass(e.className, currentSelection.className))
              .map((e) => (
                <option key={e.id} value={e.title}>
                  {e.title} ({e.examType})
                </option>
              ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Marks (Max)</label>
          <input
            type="number"
            value={totalMarks}
            onChange={(e) => setTotalMarks(Math.max(1, Number(e.target.value)))}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 w-full focus:outline-none focus:ring-2 focus:ring-brand-500"
            min={1}
            max={200}
          />
        </div>
      </Card>

      {/* Validation Alert if marks exceed maximum */}
      {hasInvalidMarks && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>Validation Error: One or more student marks exceed the maximum mark limit of {totalMarks}! Please correct them before submitting.</span>
        </div>
      )}

      {/* Student Marks Entry Roster */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft-sm">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-brand-500" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Student Roster - {currentSelection.className}-{currentSelection.section} ({currentSelection.subject})
            </h3>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            Max Marks: {totalMarks}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {mockStudents.map((student) => {
            const currentMark = marksMap[student.id]
            const isInvalid = typeof currentMark === 'number' && (currentMark < 0 || currentMark > totalMarks)

            return (
              <div
                key={student.id}
                className="flex items-center justify-between p-3 sm:px-5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-bold px-2 py-1 rounded-lg bg-slate-100 text-slate-700 shrink-0">
                    #{student.rollNo}
                  </span>
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="h-8 w-8 rounded-xl object-cover border border-slate-200 shrink-0 hidden sm:block"
                  />
                  <div className="truncate">
                    <p className="text-sm font-bold text-slate-900 truncate">{student.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">ID: {student.studentId}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative flex items-center">
                    <input
                      type="number"
                      value={currentMark === '' ? '' : currentMark}
                      onChange={(e) => handleMarkChange(student.id, e.target.value)}
                      placeholder="0"
                      min={0}
                      max={totalMarks}
                      className={`h-10 w-20 sm:w-24 px-3 rounded-xl text-center text-sm font-black border transition-colors ${
                        isInvalid
                          ? 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20'
                          : 'border-slate-200 bg-white text-slate-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                      }`}
                    />
                    <span className="ml-1.5 text-xs font-semibold text-slate-400">/ {totalMarks}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
        title="Submit Assessment Marks"
        message={`You are submitting scores for ${mockStudents.length} students in ${currentSelection.className}-${currentSelection.section} for ${examType}. Once submitted, these marks will be verified by the Examination Committee.`}
        confirmLabel="Confirm & Submit"
        isLoading={isSubmitting}
      />
    </div>
  )
}
